import UIProvider from '@nuxt/ui/components/App.vue'
import { ref } from 'vue'
import UIMarkdown from '../src/runtime/components/data/markdown/Markdown.vue'
import UITitle from '../src/runtime/components/element/title/Title.vue'
import UITabs from '../src/runtime/components/navigation/tabs/Tabs.vue'
import './preview.css'
import type { Preview } from '@storybook-vue/nuxt'

const references = import.meta.glob<string>('../src/runtime/components/*/*/*.stories.ts', { query: '?reference', import: 'default' })
const guides = import.meta.glob<string>('../src/runtime/components/*/*/*.md', { query: '?raw', import: 'default', eager: true })

/** Apply the selected Iota theme to the entire canvas, including portals. */
export default {
    parameters: {
        layout: 'centered',
        backgrounds: { disable: true },
    },
    args: { canvasTheme: 'toolbar' },
    argTypes: {
        canvasTheme: {
            name: 'Theme',
            options: ['toolbar', 'light', 'dark'],
            control: { type: 'inline-radio', labels: { toolbar: 'Follow toolbar', light: 'Light', dark: 'Dark' } },
            table: { category: 'Preview' },
        },
    },
    globalTypes: {
        theme: {
            toolbar: {
                title: 'Theme',
                dynamicTitle: true,
                items: [
                    { value: 'light', title: 'Light / Linen', icon: 'sun' },
                    { value: 'dark', title: 'Dark / Soot', icon: 'moon' },
                ],
            },
        },
    },
    initialGlobals: { theme: 'light', section: 'preview' },
    decorators: [
        (story, context) => ({
            components: { UIProvider, UITitle, UITabs, UIMarkdown, Story: story() },
            setup() {
                const file = context.parameters.fileName.replace(/^.*?modules\/ui\//, '../src/runtime/')
                const reference = ref<string>()
                /** Keep Storybook mounted while Vite opens the source location.
                 * @param event Activation of a reference link.
                 */
                function openSource(event: MouseEvent) {
                    const link = event.target instanceof Element && event.target.closest('a')
                    if (!link || link.origin !== location.origin || link.pathname !== '/__open-in-editor') return
                    event.preventDefault()
                    void fetch(link.href)
                }
                /** Load type information only on the first visit.
                 * @param section Active story tab.
                 */
                async function loadReference(section: string | number) {
                    if (section === 'reference' && !reference.value) reference.value = await references[file]?.()
                }
                void loadReference(context.globals.section)
                return {
                    reference, loadReference, openSource,
                    guide: guides[file.replace(/\.stories\.ts$/, '.md')],
                    section: context.globals.section,
                    sections: [
                        { label: 'Preview', value: 'preview', slot: 'preview' },
                        { label: 'Docs', value: 'docs', slot: 'docs' },
                        { label: 'Reference', value: 'reference', slot: 'reference' },
                    ],
                    heading: `${context.title.split('/').at(-1)} / ${context.name}`,
                    description: context.parameters.docs?.description?.story ?? context.parameters.description,
                }
            },
            template: new URLSearchParams(location.search).has('embed')
                ? '<UIProvider><div class="story-demo story-embed"><Story /></div></UIProvider>'
                : `
                <UIProvider>
                    <UITabs
                        @update:model-value="loadReference"
                        label="Story view" :items="sections" :default-value="section"
                        color="neutral" variant="solid" size="sm" :unmount-on-hide="false"
                        :theme="{ root: 'story-view', list: 'story-switch', content: 'story-panel' }"
                    >
                        <template #preview>
                            <header class="px-6 pt-6 sm:px-8 sm:pt-8">
                                <UITitle as="h1" :title="heading" :description="description" />
                            </header>
                            <div class="story-demo"><Story /></div>
                        </template>
                        <template #docs>
                            <UIMarkdown class="story-document" :value="guide" />
                        </template>
                        <template #reference>
                            <UIMarkdown v-if="reference" class="story-document story-reference" @click="openSource" :value="reference" />
                            <p v-else role="status" class="story-document">Loading reference…</p>
                        </template>
                    </UITabs>
                </UIProvider>
            `,
        }),
        (story, context) => {
            const { canvasTheme, ...args } = context.args
            const dark = (canvasTheme === 'toolbar' ? context.globals.theme : canvasTheme) === 'dark'
            document.documentElement.classList.toggle('dark', dark)
            document.documentElement.classList.toggle('light', !dark)
            document.body.style.backgroundColor = 'var(--ui-bg)'
            document.body.style.color = 'var(--ui-text)'
            return story({ args: { ...args, canvasTheme: undefined } })
        },
    ],
} satisfies Preview
