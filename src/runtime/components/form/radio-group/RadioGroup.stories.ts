import { h, ref } from 'vue'
import { UI_COLORS, UI_SIZES } from '../../../ui.const'
import UIForm from '../form/Form.vue'
import { RADIO_GROUP_ITEMS as items } from './RadioGroup.const'
import RadioGroup from './RadioGroup.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const meta = {
    title: 'Form/RadioGroup',
    component: RadioGroup,
    args: { items: ['Production', 'Preview', 'Local'], defaultValue: 'Production' },
    argTypes: {
        variant: { control: 'inline-radio', options: ['list', 'card', 'table'] },
        orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
        indicator: { control: 'inline-radio', options: ['start', 'end', 'hidden'] },
        color: { control: 'select', options: UI_COLORS },
        size: { control: 'inline-radio', options: UI_SIZES },
    },
} satisfies Meta<typeof RadioGroup>

/** Choose one environment with a pointer or the arrow keys. */
export default meta

/** Switch between three environments with one shared selection. */
export const Default: StoryObj<typeof meta> = {}

/** Give each option a description and a stable value. */
export const Items: StoryObj<typeof meta> = { args: { items, defaultValue: 'prod' } }

/** Map custom keys and preserve numeric values, including zero. */
export const ValueKey: StoryObj<typeof meta> = {
    args: { items: items.map(({ label }, id) => ({ id, title: label })), valueKey: 'id', labelKey: 'title', defaultValue: 0 },
}

/** Label the entire set of controls. */
export const Legend: StoryObj<typeof meta> = { args: { legend: 'Environment' } }

/** Compare lists, independent cards and connected rows. */
export const Variant: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'flex flex-wrap gap-6' }, (['list', 'card', 'table'] as const).map(variant =>
        h(RadioGroup, { ...args, items, defaultValue: 'prod', variant, legend: variant }))),
}

/** Compare selected and resting options across semantic colors. */
export const Color: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-4' }, UI_COLORS.map(color => h(RadioGroup, { ...args, color, orientation: 'horizontal' }))),
}

/** Compare text and indicator sizes. */
export const Size: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-4' }, UI_SIZES.map(size => h(RadioGroup, { ...args, size, orientation: 'horizontal' }))),
}

/** Arrange the options in a row. */
export const Orientation: StoryObj<typeof meta> = { args: { orientation: 'horizontal', variant: 'card' } }

/** Place the mark at either edge or let the selected card carry the color. */
export const Indicator: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-5' }, (['start', 'end', 'hidden'] as const).map(indicator =>
        h(RadioGroup, { ...args, orientation: 'horizontal', variant: 'card', indicator, legend: indicator }))),
}

/** Keep every choice unavailable. */
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true } }

/** Arrow navigation skips the unavailable option. */
export const DisabledItem: StoryObj<typeof meta> = { args: { items: items.map((item, index) => ({ ...item, disabled: index === 1 })), defaultValue: 'prod' } }

/** Bind a named group directly to a form object. */
export const Form: StoryObj<typeof meta> = {
    render: () => {
        const data = ref<Record<string, unknown>>({ region: 'London' })
        return () => h(UIForm, {
            modelValue: data.value, 'onUpdate:modelValue': value => { data.value = value },
        }, () => [
            h(RadioGroup, { name: 'region', items: ['London', 'Frankfurt'], legend: 'Region' }),
            h('pre', { class: 'mt-4 text-sm' }, JSON.stringify(data.value)),
        ])
    },
}
