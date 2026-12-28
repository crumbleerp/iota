<script setup>
const props = defineProps({ story: Object, file: String })
const mode = useColorMode()
const tab = ref('preview')
const tabs = [
    { value: 'preview', label: 'Preview' },
    { value: 'code', label: 'Code' },
]
const host = ref()
const mounted = ref(false)
const ready = ref(false)
const height = ref(props.file.endsWith('/Error') ? 400 : 210)
const code = computed(() => '```ts\n' + props.story.source + '\n```')
const copied = ref(false)
async function copy() {
    await navigator.clipboard.writeText(props.story.source)
    copied.value = true
    setTimeout(() => (copied.value = false), 1300)
}
let viewport, observer
onMounted(() => {
    viewport = new IntersectionObserver(
        ([entry]) => {
            if (!entry.isIntersecting) return
            mounted.value = true
            viewport.disconnect()
        },
        { rootMargin: '1450px 0px' },
    )
    viewport.observe(host.value)
})
function measure(event) {
    observer?.disconnect()
    const body = event.target.contentDocument?.body
    if (!body) return
    const resize = () => {
        const demo = body.querySelector('.story-demo')
        if (demo && !ready.value) {
            body.ownerDocument.fonts.ready.then(() => {
                ready.value = true
            })
        }
        if (demo && demo.scrollHeight) height.value = Math.min(720, Math.max(height.value, demo.scrollHeight))
    }
    observer = new ResizeObserver(resize)
    observer.observe(body)
    if (!body.querySelector('.story-demo')) {
        const pending = new MutationObserver(() => {
            if (body.querySelector('.story-demo')) {
                pending.disconnect()
                resize()
            }
        })
        pending.observe(body, { childList: true, subtree: true })
    }
    resize()
}
onBeforeUnmount(() => {
    viewport?.disconnect()
    observer?.disconnect()
})
</script>
<template>
    <section ref="host" :id="story.value" class="example">
        <UITitle as="h2" :title="story.label" :description="story.description" size="md" />
        <div class="surface">
            <div class="tabs">
                <UITabs v-model="tab" :items="tabs" :content="false" :label="story.label + ' view'" size="sm" />
            </div>
            <div v-show="tab === 'preview'" :style="{ minHeight: height + 'px' }">
                <iframe
                    v-if="mounted"
                    :class="{ ready }"
                    :title="story.label + ' preview'"
                    :height="height"
                    :src="
                        '/storybook/iframe.html?embed=1&viewMode=story&id=' +
                        story.value +
                        '&globals=theme:' +
                        mode.value
                    "
                    @load="measure"
                />
            </div>
            <template v-if="tab === 'code'">
                <div class="actions">
                    <UIButton
                        size="xs"
                        variant="ghost"
                        :to="'https://github.com/crumbleerp/iota/blob/main/' + file + '.stories.ts#L' + story.line"
                        label="Source"
                        target="_blank"
                    />
                    <UIButton size="xs" variant="ghost" :label="copied ? 'Copied' : 'Copy'" @click="copy" />
                </div>
                <UIMarkdown :value="code" />
            </template>
        </div>
    </section>
</template>
<style scoped>
.example {
    min-width: 0;
    scroll-margin-top: 1rem;
}
.actions {
    display: flex;
    min-height: 60px;
    padding-inline: 8px 150px;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
}
.tabs {
    position: absolute;
    z-index: 1;
    top: 8px;
    right: 8px;
}
.surface {
    position: relative;
    margin-top: 12px;
    overflow: hidden;
    border-radius: calc(var(--ui-radius) * 2);
    border: 1px solid var(--ui-border);
}
iframe {
    opacity: 0;
    display: block;
    width: 100%;
    border: 0;
}
iframe.ready {
    opacity: 1;
}
@media (prefers-reduced-motion: no-preference) {
    iframe {
        transition: opacity 140ms ease-out;
    }
}
</style>
