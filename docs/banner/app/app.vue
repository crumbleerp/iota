<script setup>
import background from './base.png?inline'
import ava from './avatars/1494790108377-be9c29b29330.jpg?inline'
import jo from './avatars/1507003211169-0a1dd7228f2d.jpg?inline'
import max from './avatars/1531123897727-8f129e1688ce.jpg?inline'

const members = [
    { alt: 'Ava Lee', src: ava },
    { alt: 'Jo Wu', src: jo },
    { alt: 'Max Day', src: max },
]
const mode = useColorMode()
const light = ref(false)
const time = ref(0)
const email = ref(true)
const push = ref(false)
const grid = ref(true)
const snap = ref(false)
const format = ref('SVG')
const page = ref(1)
const layers = ref([false, true, true])
const curve = (n) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, n)))) / 2
const opacity = computed(() => Math.round(25 + 60 * (curve(time.value / 3000) - curve((time.value - 4000) / 4000))))
const progress = computed(() => Math.round(18 + 82 * (curve(time.value / 5200) - curve((time.value - 6100) / 1900))))
const saving = computed(() => time.value >= 4200 && time.value < 5200)
const saved = computed(() => time.value >= 5200 && time.value < 7200)
const query = computed(() =>
    'Design'.slice(0, Math.max(0, Math.floor(Math.min(time.value - 400, 6900 - time.value) / 140))),
)
onMounted(() => {
    light.value = new URLSearchParams(location.search).get('theme') === 'light'
    mode.value = light.value ? 'light' : 'dark'
    window.advance = async (ms) => {
        time.value = ms
        if (ms === 500 || ms === 5900) push.value = !push.value
        if (ms === 1160 || ms === 7200) grid.value = !grid.value
        if (ms === 1600 || ms === 5500) snap.value = !snap.value
        if (ms === 3200 || ms === 7000) email.value = !email.value
        if (ms === 1200 || ms === 3600 || ms === 7100) {
            page.value = ms === 1200 ? 2 : ms === 3600 ? 3 : 1
            format.value = ['SVG', 'PNG', 'WebP'][page.value - 1]
            layers.value = [1, 2, 3].map((i) => i !== page.value)
        }
        await nextTick()
    }
})
</script>
<template>
    <NuxtApp>
        <main class="banner" :style="{ backgroundImage: `url(${background})` }">
            <section>
                <UICard>
                    <div class="stack">
                        <UITitle title="Workspace" size="md" />
                        <div class="row">
                            <UIAvatarGroup>
                                <UIAvatar v-for="member in members" :key="member.alt" v-bind="member" size="lg" />
                            </UIAvatarGroup>
                            <UIBadge color="success" variant="soft" label="Online" />
                        </div>
                    </div>
                </UICard>
                <UICard>
                    <div class="stack">
                        <UIField icon="search" :model-value="query" placeholder="Search" />
                        <div class="row">
                            Quick actions
                            <div><UIKbd value="meta" /> <UIKbd value="K" /></div>
                        </div>
                    </div>
                </UICard>
            </section>
            <section>
                <UICard>
                    <div class="stack">
                        <UITitle title="Appearance" size="md" />
                        <div class="row">
                            <UIButton
                                v-for="(color, i) in ['primary', 'info', 'success', 'warning', 'error']"
                                :key="color"
                                :color="color"
                                :variant="i + 1 === page ? 'solid' : 'soft'"
                                size="xs"
                                :icon="i + 1 === page ? 'check' : 'plus'"
                                :aria-label="color"
                            />
                        </div>
                        <div class="row">
                            Opacity <span>{{ opacity }}%</span>
                        </div>
                        <UISlider :model-value="opacity" />
                    </div>
                </UICard>
                <UICard>
                    <div class="stack">
                        <UICheckbox v-model="grid" label="Show grid" />
                        <UICheckbox v-model="snap" label="Snap to grid" />
                    </div>
                </UICard>
            </section>
            <section>
                <UICard>
                    <template #header>
                        <div class="row">
                            <UITitle title="Notifications" size="md" />
                            <UIBadge
                                variant="soft"
                                :label="saved ? 'Saved' : 'Personal'"
                                :color="saved ? 'success' : 'primary'"
                            />
                        </div>
                    </template>
                    <div class="stack">
                        <UISwitch v-model="email" label="Email updates" />
                        <UISwitch v-model="push" label="Push notifications" />
                    </div>
                    <template #footer>
                        <UIButton
                            block
                            :loading="saving"
                            :icon="saved ? 'check' : undefined"
                            :label="saved ? 'Saved' : 'Save changes'"
                            :color="saved ? 'success' : 'primary'"
                        />
                    </template>
                </UICard>
            </section>
            <section>
                <UICard>
                    <div class="stack">
                        <div class="row"><UITitle title="Export" size="md" /> {{ progress }}%</div>
                        <UIProgress :model-value="progress" :color="progress === 100 ? 'success' : 'primary'" />
                    </div>
                </UICard>
                <UICard>
                    <div class="stack">
                        <UITitle title="Format" size="md" />
                        <UIRadioGroup v-model="format" :items="['SVG', 'PNG', 'WebP']" />
                    </div>
                </UICard>
            </section>
            <section>
                <UICard>
                    <div class="stack">
                        <UITitle title="Layers" size="md" />
                        <div v-for="(label, i) in ['Canvas', 'Shapes', 'Typography']" :key="label" class="row">
                            <UICheckbox v-model="layers[i]" :label="label" /> 0{{ i + 1 }}
                        </div>
                    </div>
                </UICard>
                <UIContainer class="bg-elevated text-default rounded-xl py-5">
                    <div class="stack">
                        <UISwitch :model-value="light" label="Light mode" />
                        <UISeparator />
                        <UIPagination
                            v-model:page="page"
                            :total="30"
                            :show-controls="false"
                            :items-per-page="10"
                            :show-edges="false"
                            size="sm"
                        />
                    </div>
                </UIContainer>
            </section>
        </main>
    </NuxtApp>
</template>
<style>
html,
body {
    background: transparent !important;
}
.banner {
    width: 1400px;
    height: 490px;
    background: center/cover;
    display: flex;
    justify-content: center;
    gap: 15px;
    overflow: hidden;
    border-radius: 17px;
}
.banner > section {
    width: 249px;
    margin-top: 85px;
    flex: none;
    display: flex;
    flex-direction: column;
    gap: 15px;
}
.banner > section:nth-child(3) {
    width: 303px;
    margin-top: 173px;
}
.banner > section:nth-child(even) {
    margin-top: 143px;
}
.stack {
    display: grid;
    gap: 14px;
    grid-template-columns: minmax(0, 1fr);
}
.row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-variant-numeric: tabular-nums;
}
</style>
