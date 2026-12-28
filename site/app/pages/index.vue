<script setup>
import { pages, start, catalog } from '../../.cache/content/index.json'
import ava from '../../../docs/banner/app/avatars/1494790108377-be9c29b29330.jpg?inline'
import jo from '../../../docs/banner/app/avatars/1507003211169-0a1dd7228f2d.jpg?inline'
import max from '../../../docs/banner/app/avatars/1531123897727-8f129e1688ce.jpg?inline'
const count = pages.filter((page) => page.component).length
const description = `Buttons ripple where you press. Dialogs settle into place. Iota gives you ${count} components for Nuxt and Vue with a shared motion system, so your whole app moves in sync.`
useSeoMeta({ title: 'Iota · UI you can feel', description, ogDescription: description })
const people = { 'Ava Lee': ava, 'Jo Wu': jo, 'Max Day': max }
const stages = ['Backlog', 'In progress', 'Done']
const tags = { Design: 'primary', Engineering: 'info', Content: 'warning', Research: 'success' }
const initial = [
    ['Illustrate the onboarding flow', 'Design', 'Ava Lee', 0, 0],
    ['Test keyboard navigation', 'Research', 'Max Day', 0],
    ['Build the share dialog', 'Engineering', 'Jo Wu', 1, 1],
    ['Review empty states', 'Design', 'Ava Lee', 1],
    ['Publish the launch page', 'Content', 'Max Day', 2, 2],
    ['Set up analytics', 'Engineering', 'Jo Wu', 2],
    ['Interview five teams', 'Research', 'Max Day', 2],
]
const tasks = ref(initial.map(([name, tag, owner, stage, scene], id) => ({ name, tag, owner, stage, scene, id })))
const filter = ref('Everyone')
const selected = ref()
const editing = ref(false)
const drag = ref(null)
const over = ref(null)
const shown = computed(() => tasks.value.filter((t) => filter.value === 'Everyone' || filter.value === t.owner))
const done = computed(() => shown.value.filter((t) => t.stage === 2).length)
let next = tasks.value.length
function edit(t) {
    selected.value = t
        ? { ...t }
        : { name: '', tag: 'Design', owner: filter.value === 'Everyone' ? 'Ava Lee' : filter.value, stage: 0 }
    editing.value = true
}
function save() {
    const t = selected.value
    if (!t.name.trim()) return
    if (t.id === undefined) tasks.value.unshift({ ...t, id: next++ })
    else
        Object.assign(
            tasks.value.find((item) => item.id === t.id),
            t,
        )
    editing.value = false
}
function move(t, stage) {
    if (t) t.stage = stage
    drag.value = over.value = null
}
</script>
<template>
    <UIContainer>
        <div class="home">
            <div class="intro">
                <h1>UI you can feel</h1>
                <p>{{ description }}</p>
                <div class="row">
                    <UIButton label="Get started" color="primary" :to="start" /><UIButton
                        label="Components"
                        variant="outline"
                        :to="catalog"
                    />
                </div>
            </div>
            <section class="board">
                <div class="head">
                    <div class="row">
                        <UITitle title="Release board" size="lg" /><UIAvatarGroup
                            ><UIAvatar v-for="(src, name) in people" :key="name" :src="src" :alt="name"
                        /></UIAvatarGroup>
                    </div>
                    <div class="row">
                        <UISelect
                            v-model="filter"
                            :items="['Everyone', ...Object.keys(people)]"
                            aria-label="Filter by owner"
                            size="sm"
                            :search="false"
                        />
                        <div class="create">
                            <UIButton icon="plus" label="New task" size="sm" color="primary" @click="edit()" />
                        </div>
                    </div>
                </div>
                <div class="meter">
                    <UIProgress :model-value="done" :max="shown.length || 1" color="primary" /><span
                        >{{ done }} of {{ shown.length }} complete</span
                    >
                </div>
                <div class="columns">
                    <section
                        v-for="(stage, i) in stages"
                        :key="stage"
                        class="lane"
                        :class="{ over: over === i }"
                        @dragover.prevent="over = i"
                        @drop.prevent="move(drag, i)"
                    >
                        <div class="row">
                            <UIBadge
                                :color="['neutral', 'primary', 'success'][i]"
                                variant="soft"
                                :label="stage"
                            /><UITitle size="sm" :title="String(shown.filter((t) => t.stage === i).length)" />
                        </div>
                        <TransitionGroup name="tasks">
                            <div
                                v-for="t in shown.filter((t) => t.stage === i)"
                                :key="t.id"
                                draggable="true"
                                @dragstart="drag = t"
                                @dragend="over = drag = null"
                            >
                                <UICard>
                                    <div class="task">
                                        <ReleaseCover v-if="t.scene !== undefined" :scene="t.scene" />
                                        <div class="taskname">
                                            <UICheckbox
                                                :model-value="i === 2"
                                                :aria-label="'Complete ' + t.name"
                                                @update:model-value="move(t, i === 2 ? 1 : 2)"
                                            />
                                            <button class="edit" @click="edit(t)">{{ t.name }}</button>
                                        </div>
                                        <div class="head">
                                            <UIBadge
                                                size="sm"
                                                :color="tags[t.tag]"
                                                variant="soft"
                                                :label="t.tag"
                                            /><UIAvatar
                                                :alt="t.owner"
                                                :src="people[t.owner]"
                                                :tooltip="t.owner"
                                                size="sm"
                                            />
                                        </div></div
                                ></UICard>
                            </div>
                        </TransitionGroup>
                    </section>
                </div>
            </section>
            <UIDialog v-model:open="editing" :title="selected?.id === undefined ? 'New task' : 'Edit task'">
                <template #body
                    ><form v-if="selected" class="task" id="edit-task" @submit.prevent="save">
                        <UIFieldForm label="Task name"
                            ><UIField v-model="selected.name" autofocus placeholder="What needs doing?"
                        /></UIFieldForm>
                        <UIFieldForm label="Assignee"
                            ><UISelect v-model="selected.owner" :items="Object.keys(people)" :search="false"
                        /></UIFieldForm>
                        <UIFieldForm label="Status"
                            ><UISelect
                                v-model="selected.stage"
                                :items="stages.map((label, value) => ({ label, value }))"
                                value-key="value"
                                :search="false"
                        /></UIFieldForm>
                        <UIFieldForm label="Category"
                            ><UISelect v-model="selected.tag" :items="Object.keys(tags)" :search="false"
                        /></UIFieldForm></form
                ></template>
                <template #footer
                    ><div class="row">
                        <UIButton variant="ghost" label="Cancel" @click="editing = false" /><UIButton
                            color="primary"
                            label="Save task"
                            :disabled="!selected?.name.trim()"
                            type="submit"
                            form="edit-task"
                        /></div
                ></template>
            </UIDialog>
        </div>
    </UIContainer>
</template>
<style scoped>
.home {
    max-width: 1200px;
    margin: auto;
    padding: 5vh 0 56px;
    container-type: inline-size;
}
.intro {
    display: grid;
    justify-items: center;
    gap: 18px;
    text-align: center;
    margin-bottom: 44px;
}
h1 {
    font-size: clamp(42px, 7cqw, 78px);
    font-weight: 700;
    letter-spacing: -0.06em;
    line-height: 1.12;
}
p {
    max-width: 620px;
    text-wrap: balance;
    font-size: 18px;
    color: var(--ui-text-muted);
}
.head,
.meter,
.taskname {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    align-items: center;
}
.head {
    flex-wrap: wrap;
}
.create {
    flex: none;
    white-space: nowrap;
}
.meter {
    font-size: 13px;
    white-space: nowrap;
    color: var(--ui-text-muted);
    margin: 18px 0 24px;
}
.columns {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
}
.lane,
.task {
    display: grid;
    align-content: start;
    gap: 12px;
    min-width: 0;
}
.lane {
    border-radius: 12px;
    min-height: 150px;
}
.lane.over {
    outline: 2px dashed var(--ui-primary);
    outline-offset: 5px;
}
.taskname {
    align-items: flex-start;
    justify-content: flex-start;
}
.edit {
    font-weight: 500;
    cursor: pointer;
    text-align: left;
    overflow-wrap: anywhere;
}
.edit:hover {
    text-decoration: underline;
}
@container (max-width:760px) {
    .columns {
        grid-template-columns: 1fr;
        gap: 28px;
    }
}
@media (prefers-reduced-motion: no-preference) {
    .tasks-enter-active,
    .tasks-move {
        transition:
            transform 0.3s var(--ease-settle),
            opacity 0.2s;
    }
    .tasks-enter-from {
        opacity: 0;
        transform: translateY(10px);
    }
}
</style>
