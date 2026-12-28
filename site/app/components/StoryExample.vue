<script setup>
import { example } from '../example'
const sample = shallowRef()
const props = defineProps({ story: Object, file: String, scrolling: Boolean })
const mode = useColorMode()
const stories = import.meta.glob('../../../src/runtime/components/*/*/*.stories.ts')
const compareThemes = props.file.endsWith('/Button') && props.story.exportName === 'Themes'
const isolated = ref(props.file.endsWith('/NotificationGroup') || compareThemes)
const demo = shallowRef()
async function loadStory() {
    if (isolated.value) return
    try {
        const module = await stories['../../../' + props.file + '.stories.ts']()
        if (!host.value) return
        const meta = module.default
        const story = module[props.story.exportName]
        const args = reactive({ ...meta.args, ...story.args })
        const render = story.render ?? meta.render
        const context = { parameters: { ...meta.parameters, ...story.parameters }, args }
        demo.value = defineComponent({
            setup() {
                const view = render ? render(args, context) : () => h(meta.component, args)
                if (typeof view !== 'function') return () => h(view)
                return () => {
                    const node = view()
                    sample.value ??= () =>
                        example(
                            node,
                            meta.component,
                            'UI' + props.file.split('/').pop(),
                            props.story.source,
                            props.story.exportName,
                        )
                    return node
                }
            },
        })
    } catch {
        isolated.value = true
    }
}
onErrorCaptured(() => {
    if (isolated.value) return
    isolated.value = true
    return false
})
const host = ref()
const mounted = ref(false)
const ready = ref(false)
const height = ref(props.file.endsWith('/NotificationGroup') ? 440 : 210)
const source = computed(() => sample.value?.() ?? props.story.source)
const isStory = computed(() => props.story.language === 'ts' && source.value === props.story.source)
const code = computed(() => '```' + (isStory.value ? 'ts' : 'vue') + '\n' + source.value + '\n```')
let viewport, observer, pending
const nearby = ref(false)
// Keep unloaded examples at their reserved height during anchor navigation.
watchEffect(() => {
    if (mounted.value || !nearby.value || props.scrolling) return
    mounted.value = true
    viewport.disconnect()
    loadStory()
})
onMounted(() => {
    viewport = new IntersectionObserver(
        ([entry]) => {
            nearby.value = entry.isIntersecting
        },
        { rootMargin: isolated.value ? '0px' : '750px 0px' },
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
        pending = new MutationObserver(() => {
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
    pending?.disconnect()
    viewport?.disconnect()
    observer?.disconnect()
})
</script>
<template>
    <section ref="host" :id="story.value" class="example">
        <h2 class="section-title"><a :href="'#' + story.value">{{ story.label }}</a></h2>
        <UIMarkdown v-if="story.description" :value="story.description" />
        <a v-if="/\bcontrols?\b/i.test(story.description)" :href="'/storybook/?path=/story/' + story.value" target="_blank" rel="noopener" class="text-sm underline">Open Storybook controls</a>
        <div class="surface">
            <div class="canvas">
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
                        (compareThemes ? 'light' : mode.value)
                    "
                    @load="measure"
                />
            </div>
            <div class="snippet">
                <a v-if="isStory" class="block px-4 pt-3 text-sm underline" :href="story.storyUrl + '#L' + story.line" target="_blank" rel="noopener">View full story on GitHub</a>
                <UIMarkdown v-if="mounted" :value="code" />
                <pre v-else><code>{{story.source}}</code></pre>
            </div>
        </div>
        <UIAlert
            v-if="file.endsWith('/Calendar') && story.exportName === 'Default'"
            color="neutral"
            variant="soft"
            icon="globe"
            description="Calendar uses @internationalized/date. The browser locale sets weekday names and the start of the week. Pass locale to use the same language on the server and client."
        />
    </section>
</template>
<style scoped>
.example {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
    min-width: 0;
    scroll-margin-top: 1rem;
}
.snippet {
    border-top: 1px solid var(--ui-border);
    min-width: 0;
}
.snippet > pre {
    padding: 1rem;
    overflow: auto;
    font-size: 0.875rem;
    line-height: 1.625;
}
.snippet :deep(pre) {
    border: 0;
    border-radius: 0;
    max-height: 26rem;
}
.surface {
    position: relative;

    overflow: hidden;
    border-radius: calc(var(--ui-radius) * 2);
    border: 1px solid var(--ui-border);
}
.canvas {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    place-items: center;
    min-height: 210px;
    padding: 28px clamp(12px, 4%, 32px);
    overflow: auto;
    background: var(--ui-bg);
}
.canvas:has(iframe) {
    padding: 0;
}
.canvas :deep(.story-viewport) {
    height: 420px;
    width: 100%;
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
