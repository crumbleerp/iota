import { useClipboard } from '@vueuse/core'
import { h, ref } from 'vue'
import { ICON_STATES } from './Icon.const'
import Icon from './Icon.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const UIIcon = Icon<'sun' | 'layers' | 'folder-sync'>

const meta = {
    title: 'Element/Icon',
    component: UIIcon,
    args: { size: 48 },
    argTypes: {
        label: { control: 'text' },
        size: { control: { type: 'range', min: 16, max: 128, step: 4 } },
        speed: { control: { type: 'range', min: 0.25, max: 2, step: 0.25 } },
        delay: { control: { type: 'number', min: 0, step: 100 } },
    },
} satisfies Meta<typeof UIIcon>

/** Compare static, one-shot and state-driven icons. */
export default meta

/** Render a static Vadivam icon. */
export const Static: StoryObj<typeof Icon<'sun'>> = { args: { name: 'sun', label: 'Sun' } }
/** Repeat a single action with a pause. */
export const Animated: StoryObj<typeof Icon<'layers'>> = { args: { name: 'layers', loop: true, speed: 1, delay: 600 } }
/** Switch between the four folder sync states. */
export const Stateful: StoryObj<typeof Icon<'folder-sync'>> = {
    args: { name: 'folder-sync', label: 'Folder sync', state: 'syncing', speed: 1, delay: 0 },
    argTypes: { state: { control: 'radio', options: ICON_STATES } },
}

/** Activate the action by click, Enter or Space. */
export const Clickable: StoryObj<typeof Icon<'copy'>> = {
    args: { name: 'copy', size: 24, label: 'Copy project name' },
    render: args => ({
        setup() {
            const state = ref<{ result?: 'copied' | 'failed' }>({})
            const { copy } = useClipboard({ legacy: true })
            const methods = {
                async copy() {
                    try {
                        await copy('catalog')
                        state.value.result = 'copied'
                    } catch {
                        state.value.result = 'failed'
                    }
                },
            }

            return () => h('div', { class: 'grid gap-3' }, [
                h('div', { class: 'flex items-center gap-3' }, [
                    h('code', 'catalog'),
                    h(Icon<'copy'>, { ...args, state: state.value.result ?? 'idle', onClick: methods.copy }),
                ]),
                h('output', { class: 'min-h-5 text-sm' }, state.value.result),
            ])
        },
    }),
}

/** A static icon also gets native button semantics. */
export const Toggle: StoryObj<typeof Icon<'sun'>> = {
    args: { name: 'sun', size: 24, label: 'Light', disabled: false },
    render: args => ({
        setup() {
            const state = ref<{ active?: boolean }>({})
            const methods = {
                toggle() {
                    state.value.active = !state.value.active || undefined
                },
            }

            return () => h(Icon<'sun'>, {
                ...args,
                'aria-pressed': !!state.value.active,
                theme: { base: state.value.active ? 'bg-butter text-soot' : '' },
                onClick: methods.toggle,
            })
        },
    }),
}

/** Compare the same SVG at common display sizes. */
export const Sizes: StoryObj<typeof Icon<'sun'>> = {
    args: { name: 'sun' },
    render: args => () => h('div', { class: 'flex flex-wrap items-end gap-5' }, [16, 20, 24, 32, 48].map(size =>
        h('div', { class: 'grid justify-items-center gap-2 text-sm' }, [
            h(Icon<'sun'>, { ...args, size }),
            h('span', String(size)),
        ]))),
}

/** Use currentColor for both static and moving paths. */
export const Colors: StoryObj<typeof Icon<'layers'>> = {
    args: { name: 'layers', loop: true, delay: 800, size: 32 },
    render: args => () => h('div', { class: 'flex flex-wrap gap-4' },
        ['text-default', 'text-violet-700 dark:text-aster', 'text-blue-700 dark:text-azure', 'text-emerald-700 dark:text-jade', 'text-amber-700 dark:text-marigold', 'text-rose-700 dark:text-poppy'].map(color =>
            h(Icon<'layers'>, { ...args, class: color }))),
}

/** Compare playback speeds with the same pause between repeats. */
export const Playback: StoryObj<typeof Icon<'layers'>> = {
    args: { name: 'layers', loop: true, delay: 500 },
    render: args => () => h('div', { class: 'flex gap-8' }, [0.5, 1, 2].map(speed =>
        h('div', { class: 'grid justify-items-center gap-3' }, [
            h(Icon<'layers'>, { ...args, speed }),
            h('span', { class: 'font-mono text-sm' }, `${speed}×`),
        ]))),
}

/** Compare animated crop shapes at their natural proportions. */
export const Ratios: StoryObj<typeof Icon<'ratio-square'>> = {
    args: { name: 'ratio-square', size: 24 },
    render: args => () => h('div', { class: 'flex flex-wrap items-center justify-center gap-4' },
        (['ratio-original', 'ratio-square', 'ratio-wide', 'ratio-tall'] as const)
            .map(name => h(Icon<typeof name>, { name, label: name, size: args.size, loop: true, delay: 1200 }))),
}
/** Preview the light, color and texture gestures. */
export const Adjustments: StoryObj<typeof Icon<'exposure'>> = {
    args: { name: 'exposure', size: 24 },
    render: args => () => h('div', { class: 'flex flex-wrap items-center justify-center gap-4' },
        (['exposure', 'brightness', 'contrast', 'saturation', 'warmth', 'palette', 'vignette', 'blur', 'grain'] as const)
            .map(name => h(Icon<typeof name>, { name, label: name, size: args.size, loop: true, delay: 1200 }))),
}
