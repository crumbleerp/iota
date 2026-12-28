<script setup>
const props = defineProps({ story: Object, file: String })
const mode = useColorMode()
const stories = import.meta.glob('../../../src/runtime/components/*/*/*.stories.ts')
const isolated = ref(/\/(Error|Sidebar|Drawer|Dialog|NotificationGroup|Notification|Dropdown|ContextMenu|CommandPalette)$/.test(props.file))
const demo = shallowRef()
async function loadStory() {
    if (isolated.value) return
    try {
        const module = await stories['../../../' + props.file + '.stories.ts']()
        const meta = module.default
        const story = module[props.story.exportName]
        const args = reactive({ ...meta.args, ...story.args })
        const render = story.render ?? meta.render
        const context = { parameters: { ...meta.parameters, ...story.parameters }, args }
        demo.value = render ? render(args, context) : () => h(meta.component, args)
    } catch {
        isolated.value = true
    }
}
onErrorCaptured(() => {
    if (isolated.value) return
    isolated.value = true
    return false
})
const tab = ref('preview')
const tabs = [
    { value: 'preview', label: 'Preview' },
    { value: 'code', label: 'Code' },
]
const host = ref()
const mounted = ref(false)
const ready = ref(false)
const height = ref(props.file.endsWith('/Error') ? 400 : 210)
const code = computed(() => '```vue\n' + props.story.source + '\n```')
let viewport, observer
onMounted(() => {
    viewport = new IntersectionObserver(
        ([entry]) => {
            if (!entry.isIntersecting) return
            mounted.value = true
            loadStory()
            viewport.disconnect()
        },
        { rootMargin: isolated.value ? '450px 0px' : '1200px 0px' },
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
            <div v-show="tab === 'preview'" class="canvas">
                <component :is="demo" v-if="demo && !isolated" />
                <iframe
                    v-else-if="mounted && isolated"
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
            <div v-if="tab === 'code'" class="snippet"><UIMarkdown :value="code" /></div>
        </div>
    </section>
</template>
<style scoped>
.example {
    min-width: 0;
    scroll-margin-top: 1rem;
}
.snippet {
    background: var(--ui-bg-elevated);
}
.snippet :deep(pre) {border:0; padding-top: 3.75rem}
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
.canvas {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    place-items: center;
    min-height: 210px;
    padding: 64px clamp(12px, 4%, 32px) 36px;
    overflow: auto;
    background: var(--ui-bg-elevated);
}
.canvas:has(iframe) {padding:60px 0 0}
.canvas :deep(.story-viewport) { height: 420px; width: 100% }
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
