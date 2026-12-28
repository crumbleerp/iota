import { h } from 'vue'
import { UI_COLORS, UI_ORIENTATIONS, UI_SIZES } from '../../../ui.const'
import UIButton from '../button/Button.vue'
import { SEPARATOR_POSITIONS, SEPARATOR_TYPES } from './Separator.const'
import UISeparator from './Separator.vue'
import type { Separator } from './Separator.types'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const Rule = UISeparator<UI.Icon.Name>
const meta = {
    title: 'Element/Separator',
    component: Rule,
    args: { orientation: 'horizontal', type: 'solid', size: 'xs', position: 'center', color: 'neutral' },
    argTypes: {
        orientation: { control: 'inline-radio', options: UI_ORIENTATIONS },
        position: { control: 'inline-radio', options: SEPARATOR_POSITIONS },
        size: { control: 'inline-radio', options: UI_SIZES },
        type: { control: 'inline-radio', options: SEPARATOR_TYPES },
        color: { control: 'select', options: UI_COLORS },
    },
    render: args => () => h('div', { class: 'flex h-48 w-96 max-w-full items-center justify-center' }, [h(Rule, { ...args })]),
} satisfies Meta<Separator.Props>

/** Divide related content with a line or a labelled break. */
export default meta

/** A single continuous line between sections. */
export const Default: StoryObj<Separator.Props> = {}

/** Use the height of the parent to divide adjacent columns. */
export const Orientation: StoryObj<Separator.Props> = { args: { orientation: 'vertical' } }

/** Put a short caption between the two halves. */
export const Label: StoryObj<Separator.Props> = { args: { label: 'Today' } }

/** Align the same label to the start, center or end. */
export const Position: StoryObj<Separator.Props> = {
    render: args => () => h('div', { class: 'grid w-96 max-w-full gap-6' },
        SEPARATOR_POSITIONS.map(position => h(Rule, { ...args, label: 'Revisions', position }))),
}

/** Use a stateful icon as a section marker. */
export const Icon: StoryObj<Separator.Props> = { args: { icon: { name: 'folder', state: 'open' } } }

/** Mark a change of author with a portrait. */
export const Avatar: StoryObj<Separator.Props> = { args: { avatar: { alt: 'Mira Chen', color: 'neutral' } } }

/** Compare all semantic colors in either theme. */
export const Color: StoryObj<Separator.Props> = {
    render: args => () => h('div', { class: 'grid w-96 max-w-full gap-4' },
        UI_COLORS.map(color => h(Rule, { ...args, color, label: color }))),
}

/** Compare solid, dashed and dotted rules. */
export const Type: StoryObj<Separator.Props> = {
    args: { size: 'sm', color: 'neutral' },
    render: args => () => h('div', { class: 'grid w-96 max-w-full gap-6' },
        SEPARATOR_TYPES.map(type => h(Rule, { ...args, type, label: type }))),
}

/** Compare all five line weights. */
export const Size: StoryObj<Separator.Props> = {
    args: { color: 'neutral' },
    render: args => () => h('div', { class: 'grid w-96 max-w-full gap-5' },
        UI_SIZES.map(size => h(Rule, { ...args, label: size.toUpperCase(), size }))),
}

/** Combine a label, avatar group, count and shortcut using props. */
export const Accessories: StoryObj<Separator.Props> = {
    args: { avatar: [{ alt: 'Mira Chen' }, { alt: 'Alex Kim' }], label: 'Reviewers', badge: 2, kbds: ['meta', 'r'] },
}

/** Place an action between two decorative lines. */
export const Slot: StoryObj<Separator.Props> = {
    render: args => () => h('div', { class: 'w-96 max-w-full' }, [
        h(Rule, { ...args, decorative: true }, () => h(UIButton, { label: 'New revision', icon: 'folder', size: 'sm', variant: 'outline' })),
    ]),
}

/** Customize the caption without changing the line. */
export const Theme: StoryObj<Separator.Props> = {
    args: { type: 'dashed', label: 'rev-042', theme: { label: 'font-mono text-xs text-muted' } },
}
