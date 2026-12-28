import { useOverlay } from '@nuxt/ui/composables/useOverlay'
import { h, ref } from 'vue'
import { createCursorArea } from '../../../storybook/utils/cursor'
import { createPlacements } from '../../../storybook/utils/positions'
import Button from '../../element/button/Button.vue'
import { COMMAND_PALETTE_GROUPS } from '../../navigation/command-palette/CommandPalette.const'
import UICommandPalette from '../../navigation/command-palette/CommandPalette.vue'
import { POPOVER_LABELS } from './Popover.const'
import { LOCATIONS } from './Popover.utils'
import Popover from './Popover.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const meta = {
    title: 'Overlay/Popover',
    component: Popover,
    args: { arrow: false, location: 'bottom' },
    argTypes: {
        location: { control: 'select', options: LOCATIONS },
    },
    render: args => () => h(Popover, args, {
        default: () => h(Button, { label: 'Revision details' }),
        content: ({ close }: { close?: () => void }) => h('div', { class: 'grid gap-3 p-4' }, [
            h('strong', { class: 'font-medium' }, 'Production / Revision 42'),
            h('p', { class: 'text-sm' }, 'All checks passed.'),
            close && h(Button, { label: 'Done', size: 'sm', onClick: close }),
        ]),
    }),
} satisfies Meta<typeof Popover>

/** Explore the popover in either theme. */
export default meta

/** Open from an accessible button. */
export const Default: StoryObj<typeof meta> = {}

/** Open the panel above the start of the button. If space is limited, it moves below the button. */
export const Location: StoryObj<typeof meta> = {
    args: { location: 'top start' },
}

/** Click a button to inspect the corresponding placement. */
export const Positions: StoryObj<typeof meta> = {
    parameters: { controls: { exclude: ['location', 'open', 'modal', 'mode'] } },
    render: args => () => createPlacements((location, createTrigger) =>
        h(Popover, {
            ...args,
            location,
            modal: false,
            content: { avoidCollisions: false, onOpenAutoFocus: (event: Event) => event.preventDefault() },
        }, {
            default: createTrigger,
            content: () => h('p', { class: 'px-3 py-2 text-xs' }, location),
        })),
}

/** Preview non-interactive details on hover. */
export const Hover: StoryObj<typeof meta> = { args: { mode: 'hover' } }

/** Anchor a one-shot panel to an existing button through the Nuxt overlay provider. */
export const Programmatic: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const overlay = useOverlay()
            const methods = {
                async open(event: MouseEvent) {
                    const reference = event.currentTarget
                    if (!(reference instanceof HTMLElement)) return
                    const panel = overlay.create(Popover, { destroyOnClose: true })
                    const instance = panel.open({ ...args, reference, text: 'Revision 42 is healthy.' })
                    await instance.result
                    reference.focus()
                },
            }

            return () => h(Button, { label: 'Revision details', onClick: methods.open })
        },
    }),
}

/** Position content against a separate anchor. */
export const Anchor: StoryObj<typeof meta> = {
    render: args => () => h(Popover, args, {
        default: () => h(Button, { label: 'Inspect' }),
        anchor: () => h('p', { class: 'mt-10 text-center' }, 'Revision 42'),
        content: () => h('p', { class: 'p-4' }, 'All checks passed.'),
    }),
}

/** Preview delay behavior. */
export const Delay: StoryObj<typeof meta> = { args: { mode: 'hover', openDelay: 450, closeDelay: 200 } }

/** Preview arrow behavior. */
export const Arrow: StoryObj<typeof meta> = { args: { arrow: true } }

/** Preview modal behavior. */
export const Modal: StoryObj<typeof meta> = { args: { modal: true } }

/** Preview persistent behavior. */
export const Persistent: StoryObj<typeof meta> = { args: { dismissible: false } }

/** Drive the open model from the parent. */
export const Controlled: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const state = ref<{ open?: boolean }>({})

            return () => h(Popover, {
                ...args,
                open: !!state.value.open,
                'onUpdate:open': (open: boolean) => { state.value.open = open || undefined },
            }, {
                default: () => h(Button, { label: state.value.open ? 'Open' : 'Show popover' }),
                content: () => h(Button, { label: 'Done', onClick: () => { state.value.open = undefined } }),
            })
        },
    }),
}

/** Place the panel beside the start of its trigger. */
export const Content: StoryObj<typeof meta> = {
    args: { location: 'top start' },
    render: args => () => h(Popover, { ...args, content: { sideOffset: 12 } }, {
        default: () => h(Button, { label: 'Revision' }),
        content: () => h('p', { class: 'p-4' }, 'Revision 42'),
    }),
}

/** Search grouped commands directly in the content slot. */
export const CommandPalette: StoryObj<typeof meta> = {
    render: args => {
        const open = ref<boolean>(false)
        return () => h(Popover, {
            ...args, title: 'Commands', open: open.value,
            'onUpdate:open': (value: boolean) => { open.value = value },
        }, {
            default: () => h(Button, { label: 'Commands' }),
            content: () => h(UICommandPalette, { class: 'w-80 max-w-full', groups: COMMAND_PALETTE_GROUPS, onClose: () => { open.value = false } }),
        })
    },
}

/** Follow pointer coordinates using a virtual anchor. */
export const FollowingCursor: StoryObj<typeof meta> = {
    args: { location: 'top' },
    render: args => ({
        setup() {
            const { state, createTarget } = createCursorArea()

            return () => h(Popover, {
                ...args,
                open: !!state.value.open,
                reference: state.value.reference,
                content: { sideOffset: 14 },
            }, {
                default: createTarget,
                content: () => h('p', { class: 'p-3' }, 'Revision 42'),
            })
        },
    }),
}

/** Move the pointer between related disclosures. */
export const Morph: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'flex gap-2' }, POPOVER_LABELS.map(text =>
        h(Popover, { ...args, text, mode: 'hover', closeDelay: 90, openDelay: 100 }, () => h(Button, { label: text, variant: 'ghost' })))),
}
