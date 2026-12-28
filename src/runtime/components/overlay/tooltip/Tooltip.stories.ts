import { useOverlay } from '@nuxt/ui/composables/useOverlay'
import { h, ref } from 'vue'
import { createCursorArea } from '../../../storybook/utils/cursor'
import { createPlacements } from '../../../storybook/utils/positions'
import { UI_COLORS } from '../../../ui.const'
import Button from '../../element/button/Button.vue'
import { LOCATIONS } from '../popover/Popover.utils'
import Tooltip from './Tooltip.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const meta = {
    title: 'Overlay/Tooltip',
    component: Tooltip,
    args: { text: 'Refresh revisions', arrow: false, location: 'bottom' },
    argTypes: {
        color: { control: 'select', options: UI_COLORS },
        location: { control: 'select', options: LOCATIONS },
    },
    render: args => () => h(Tooltip, args, {
        default: () => h(Button, { icon: 'refresh', 'aria-label': 'Refresh revisions' }),
    }),
} satisfies Meta<typeof Tooltip>

/** Explore the tooltip in either theme. */
export default meta

/** Open from an accessible button. */
export const Default: StoryObj<typeof meta> = {}

/** Compare the seven semantic surfaces with matching arrows. */
export const Colors: StoryObj<typeof meta> = {
    args: { arrow: true, location: 'top' },
    parameters: { controls: { exclude: ['color', 'text', 'open', 'location'] } },
    render: args => () => h('div', { class: 'flex max-w-xl flex-wrap justify-center gap-x-6 gap-y-16 pt-14' },
        UI_COLORS.map(color => h(Tooltip, { ...args, key: color, color, text: color, open: true }, () =>
            h(Button, { label: color, variant: 'ghost', size: 'sm' })))),
}

/** Change location in Controls while the tooltip remains visible. */
export const Location: StoryObj<typeof meta> = {
    args: { location: 'top start', open: true },
    render: args => () => h(Tooltip, { ...args, text: args.location }, () =>
        h(Button, { label: 'Refresh revisions', icon: 'refresh', class: 'h-16' })),
}

/** Compare all physical placements at once, including the centered overlay. */
export const Positions: StoryObj<typeof meta> = {
    parameters: { controls: { exclude: ['location', 'text', 'open'] } },
    render: args => () => createPlacements((location, createTrigger) =>
        h(Tooltip, { ...args, location, text: location, open: true, content: { avoidCollisions: false } }, createTrigger)),
}

/** Show a keyboard shortcut with the label. */
export const Shortcut: StoryObj<typeof meta> = { args: { kbds: ['shift', 'R'] } }

/** Anchor a one-shot panel to an existing button through the Nuxt overlay provider. */
export const Programmatic: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const overlay = useOverlay()
            const methods = {
                async open(event: MouseEvent) {
                    const reference = event.currentTarget
                    if (!(reference instanceof HTMLElement)) return
                    const panel = overlay.create(Tooltip, { destroyOnClose: true })
                    const instance = panel.open({ ...args, reference })
                    const timer = window.setTimeout(() => panel.close(), 2000)
                    await instance.result
                    window.clearTimeout(timer)
                },
            }

            return () => h(Button, { label: 'Show shortcut', onClick: methods.open })
        },
    }),
}

/** Preview text behavior. */
export const Text: StoryObj<typeof meta> = { args: { text: 'Check for new revisions' } }

/** Preview delay behavior. */
export const Delay: StoryObj<typeof meta> = { args: { delayDuration: 800 } }

/** Preview arrow behavior. */
export const Arrow: StoryObj<typeof meta> = { args: { arrow: true } }

/** Preview disabled behavior. */
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true } }

/** Drive the open model from the parent. */
export const Controlled: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const state = ref<{ open?: boolean }>({})

            return () => h(Tooltip, {
                ...args,
                open: !!state.value.open,
                'onUpdate:open': (open: boolean) => { state.value.open = open || undefined },
            }, {
                default: () => h(Button, { label: state.value.open ? 'Open' : 'Show tooltip' }),
            })
        },
    }),
}

/** Place the panel beside the start of its trigger. */
export const Content: StoryObj<typeof meta> = {
    args: { location: 'top start' },
    render: args => () => h(Tooltip, { ...args, content: { sideOffset: 12 } }, {
        default: () => h(Button, { label: 'Revision' }),
    }),
}

/** Follow pointer coordinates using a virtual anchor. */
export const FollowingCursor: StoryObj<typeof meta> = {
    args: { location: 'top' },
    render: args => ({
        setup() {
            const { state, createTarget } = createCursorArea()

            return () => h(Tooltip, {
                ...args,
                open: !!state.value.open,
                reference: state.value.reference,
                content: { sideOffset: 14 },
            }, {
                default: createTarget,
            })
        },
    }),
}

/** Move quickly between adjacent controls to transfer the same surface. */
export const Morph: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'flex gap-2' }, ['Overview', 'Project settings', 'Logs'].map(text =>
        h(Tooltip, { ...args, text, delayDuration: 0 }, () => h(Button, { label: text, variant: 'ghost' })))),
}

/** Inherit trigger behavior from UIPopover. */
export const Click: StoryObj<typeof meta> = { args: { mode: 'click', arrow: true } }
