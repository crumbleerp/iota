import { h, ref } from 'vue'
import { UI_COLORS, UI_SIZES } from '../../../ui.const'
import Radio from './Radio.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const meta = {
    title: 'Form/Radio',
    component: Radio,
    args: { label: 'Production', description: 'Serve live traffic.' },
    argTypes: {
        color: { control: 'select', options: UI_COLORS },
        size: { control: 'inline-radio', options: UI_SIZES },
    },
} satisfies Meta<typeof Radio>

/** A native single-choice control with a circular indicator. */
export default meta

/** Select the option by clicking the mark or its label. */
export const Default: StoryObj<typeof meta> = {}

/** Two individual radios sharing a form name and a model. */
export const Controlled: StoryObj<typeof meta> = {
    render: () => {
        const selected = ref<string>('London')
        return () => h('div', { class: 'flex gap-4' }, ['London', 'Frankfurt'].map(value =>
            h(Radio, { value, label: value, name: 'region', modelValue: selected.value, 'onUpdate:modelValue': next => { selected.value = String(next) } })))
    },
}

/** Compare the selected mark across semantic colors. */
export const Color: StoryObj<typeof meta> = {
    render: () => () => h('div', { class: 'grid gap-3' }, UI_COLORS.map(color => h(Radio, { color, label: color, defaultValue: true }))),
}

/** Compare the five sizes with the same description. */
export const Size: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-3' }, UI_SIZES.map(size => h(Radio, { ...args, size, label: size, defaultValue: true }))),
}

/** Keep the selected option visible when changes are disabled. */
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true, defaultValue: true } }

/** A larger target with an animated icon. */
export const Card: StoryObj<typeof meta> = { args: { variant: 'card', icon: 'folder', indicator: 'end' } }
