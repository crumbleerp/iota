import { h } from 'vue'
import { UI_COLORS } from '../../../ui.const'
import Button from '../button/Button.vue'
import { KBD_LABELS, KBD_MODIFIERS, KBD_SIZES, KBD_VARIANTS } from './Kbd.const'
import Kbd from './Kbd.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const meta = {
    title: 'Element/Kbd',
    component: Kbd,
    args: { value: 'K', color: 'neutral', variant: 'outline', size: 'md' },
    argTypes: {
        color: { control: 'select', options: UI_COLORS },
        variant: { control: 'inline-radio', options: KBD_VARIANTS },
        size: { control: 'inline-radio', options: KBD_SIZES },
    },
} satisfies Meta<typeof Kbd>

/** Keyboard labels and platform shortcuts. */
export default meta

/** Render the default slot. */
export const Default: StoryObj<typeof meta> = {
    render: args => () => h(Kbd, args, () => args.value),
}

/** Resolve a named key to its glyph. */
export const Value: StoryObj<typeof meta> = { args: { value: 'shift' } }

/** Use the platform's command modifier. */
export const MetaKey: StoryObj<typeof meta> = { args: { value: 'meta' } }

/** Compose one label per key. */
export const Shortcut: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'flex items-center gap-1' }, ['meta', 'shift', args.value].map(value => h(Kbd, { ...args, value }))),
}

/** Compare key weights across common shortcut combinations. */
export const Shortcuts: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid justify-items-end gap-3' }, [
        ['meta', 'K'], ['meta', 'shift', 'K'], ['ctrl', 'alt', 'delete'], ['shift', 'enter'], ['escape'],
    ].map(keys => h('div', { class: 'flex items-center gap-1' }, keys.map(value => h(Kbd, { ...args, value }))))),
}

/** Press a displayed key to test its feedback at every size. */
export const Keyboard: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid max-w-xl gap-6' }, KBD_SIZES.map(size =>
        h('div', { class: 'flex flex-wrap items-center gap-2' }, [
            ...Object.keys(KBD_MODIFIERS), ...Object.keys(KBD_LABELS), 'A', 'K', '1', 'F2', '/', '+', '-',
        ].map(value => h(Kbd, { ...args, size, value }))),
    )),
}

/** Press K or click a button to compare feedback across surfaces. */
export const Ripple: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-3' }, KBD_VARIANTS.map(variant =>
        h('div', { class: 'flex items-center justify-between gap-4' }, [
            h(Button, { color: args.color, size: 'sm', variant, label: variant }),
            h(Kbd, { ...args, variant }),
        ]),
    )),
}

/** Compare semantic colors. */
export const Color: StoryObj<typeof meta> = {
    args: { variant: 'solid' },
    render: args => () => h('div', { class: 'flex flex-wrap gap-2' }, UI_COLORS.map(color => h(Kbd, { ...args, color }))),
}

/** Compare key surfaces. */
export const Variant: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'flex flex-wrap gap-2' }, KBD_VARIANTS.map(variant => h(Kbd, { ...args, variant }))),
}

/** Compare key heights. */
export const Size: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'flex items-center gap-2' }, KBD_SIZES.map(size => h(Kbd, { ...args, size }))),
}

/** Override the key shape and weight. */
export const Class: StoryObj<typeof meta> = { args: { variant: 'subtle', class: 'font-bold rounded-full' } }

/** Customize only this key. */
export const Theme: StoryObj<typeof meta> = { args: { theme: { base: 'rounded-full font-bold' } } }
