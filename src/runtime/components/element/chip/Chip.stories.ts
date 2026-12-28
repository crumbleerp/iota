import { createVNode, h, ref } from 'vue'
import { UI_COLORS } from '../../../ui.const'
import Avatar from '../avatar/Avatar.vue'
import Button from '../button/Button.vue'
import Icon from '../icon/Icon.vue'
import { CHIP_SIZES, CHIP_POSITIONS } from './Chip.const'
import Chip from './Chip.vue'
import type { ChipProps } from '@nuxt/ui'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

/** Chip statuses shown in Storybook. */
const CHIP_STATUSES = [
    { label: 'Online', color: 'success' },
    { label: 'Away', color: 'warning' },
    { label: 'Busy', color: 'error' },
    { label: 'Offline', color: 'neutral' },
] as const

const methods = {
    createInbox(label = 'Inbox with unread mail') {
        return h(Button, { icon: 'mail', class: 'size-11', color: 'neutral', variant: 'subtle', 'aria-label': label })
    },
    createAvatar() {
        return createVNode(Avatar<'user'>, { alt: 'Sam Lee', size: '3xl', color: 'neutral' })
    },
    createRow(args: ChipProps, options: ChipProps[]) {
        return h('div', { class: 'flex flex-wrap justify-center gap-6 p-4' }, options.map(option =>
            h(Chip, { ...args, ...option }, () => methods.createInbox())))
    },
}

const meta = {
    title: 'Element/Chip',
    component: Chip,
    args: { size: 'md', position: 'top-right', show: true },
    argTypes: {
        color: { control: 'select', options: UI_COLORS },
        size: { control: 'select', options: CHIP_SIZES },
        position: { control: 'inline-radio', options: CHIP_POSITIONS },
        animated: { control: 'boolean' },
        inset: { control: 'boolean' },
        show: { control: 'boolean' },
        text: { control: 'text' },
    },
    render: args => () => h(Chip, args, () => methods.createInbox(args.show ? 'Inbox with unread mail' : 'Inbox')),
} satisfies Meta<typeof Chip>

/** Small indicators attached to a control or placed beside a label. */
export default meta

/** Mark the inbox without changing its layout. */
export const Default: StoryObj<typeof meta> = {}

/** Hover or focus the inbox to accelerate the Liquid contour. */
export const Animated: StoryObj<typeof meta> = {
    args: { animated: true, size: '3xl' },
}

/** Compare the Liquid contour at 64 px and at its normal size. */
export const Liquid: StoryObj<typeof meta> = {
    args: { animated: true, standalone: true, color: 'success' },
    render: args => () => h('div', { class: 'flex items-center gap-12' }, [
        h(Chip, { ...args, theme: { base: 'size-16' } }),
        h(Chip, args),
    ]),
}

/** Compare shared semantic colors. */
export const Colors: StoryObj<typeof meta> = {
    render: args => () => methods.createRow(args, UI_COLORS.map(color => ({ color }))),
}

/** Compare all nine dot sizes. */
export const Sizes: StoryObj<typeof meta> = {
    render: args => () => methods.createRow(args, CHIP_SIZES.map(size => ({ size }))),
}

/** Allow counters to grow horizontally. */
export const Text: StoryObj<typeof meta> = {
    args: { size: '3xl', text: 5 },
    render: args => () => h(Chip, args, () => methods.createInbox(`Inbox, ${args.text} unread`)),
}

/** Compare physical corners on the same target. */
export const Positions: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid grid-cols-2 gap-6' }, CHIP_POSITIONS.map(position =>
        h(Chip, { ...args, position }, () => methods.createInbox()))),
}

/** Keep the indicator inside the host bounds. */
export const Inset: StoryObj<typeof meta> = {
    args: { inset: true, color: 'success' },
    render: args => () => h('div', { class: 'flex items-center gap-6' }, [
        h(Chip, args, () => methods.createInbox()),
        h(Chip, args, methods.createAvatar),
    ]),
}

/** Pair the status with visible text. */
export const Standalone: StoryObj<typeof meta> = {
    args: { standalone: true, inset: true, color: 'success' },
    render: args => () => h('div', { class: 'flex items-center gap-2 text-sm' }, [h(Chip, args), 'Online']),
}

/** Use an icon in the content slot. */
export const Content: StoryObj<typeof meta> = {
    args: { color: 'success', size: '3xl' },
    render: args => () => h(Chip, args, {
        default: () => methods.createInbox('Inbox synced'),
        content: () => h(Icon, { name: 'check', size: 12, 'aria-hidden': true }),
    }),
}

/** Advance through presence states and hide the indicator when offline. */
export const Visibility: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const state = ref<{ index: number }>({ index: 0 })
            return () => {
                const status = CHIP_STATUSES[state.value.index]!
                return h('div', { class: 'flex items-center gap-4' }, [
                    h(Chip, { ...args, inset: true, color: status.color, show: status.label !== 'Offline' }, methods.createAvatar),
                    h(Button, {
                        label: status.label,
                        variant: 'outline',
                        class: 'w-28',
                        'aria-label': `Status: ${status.label}. Change status`,
                        onClick: () => { state.value.index = (state.value.index + 1) % CHIP_STATUSES.length },
                    }),
                ])
            }
        },
    }),
}
