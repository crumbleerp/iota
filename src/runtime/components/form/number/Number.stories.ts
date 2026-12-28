import { h, ref } from 'vue'
import { FIELD_COLORS, FIELD_VARIANTS } from '../../../storybook/const'
import { UI_SIZES } from '../../../ui.const'
import UIButton from '../../element/button/Button.vue'
import UIFieldForm from '../field-form/FieldForm.vue'
import UIForm from '../form/Form.vue'
import UINumber from './Number.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const Numeric = UINumber<UI.Icon.Name>
const meta = {
    title: 'Form/Number',
    component: Numeric,
    args: { size: 'md', variant: 'outline', color: 'primary', orientation: 'horizontal' },
    argTypes: {
        size: { control: 'inline-radio', options: UI_SIZES },
        color: { control: 'select', options: FIELD_COLORS },
        variant: { control: 'inline-radio', options: FIELD_VARIANTS },
        orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
        min: { control: 'number' }, max: { control: 'number' }, step: { control: 'number' },
        increment: { control: 'boolean' }, decrement: { control: 'boolean' },
    },
    render: args => () => h(Numeric, { 'aria-label': 'Quantity', class: 'w-64', ...args }),
} satisfies Meta<typeof Numeric>

/** Edit numeric values with the keyboard or step controls. */
export default meta

/** Type a quantity or use the arrow keys. Step buttons are off by default. */
export const Default: StoryObj<typeof meta> = { args: { defaultValue: 4 } }

/** Stop at zero and ten. */
export const MinMax: StoryObj<typeof meta> = { args: { increment: true, decrement: true, min: 0, max: 10, defaultValue: 0 } }

/** Adjust capacity in blocks of five. */
export const Step: StoryObj<typeof meta> = { args: { increment: true, decrement: true, step: 5, defaultValue: 15 } }

/** Use 20 for the first step from an empty field. */
export const StartingValue: StoryObj<typeof meta> = { args: { increment: true, decrement: true, startingValue: 20, placeholder: 'Capacity' } }

/** Keep a typed value outside the bounds for validation. */
export const AllowInvalid: StoryObj<typeof meta> = { args: { min: 1, max: 10, allowInvalid: true, defaultValue: 12 } }

/** Place the minus and plus buttons on opposite sides. */
export const Horizontal: StoryObj<typeof meta> = { args: { increment: true, decrement: true, defaultValue: 4 } }

/** Enable the increment action independently. */
export const IncrementOnly: StoryObj<typeof meta> = { args: { increment: true, defaultValue: 4 } }

/** Enable the decrement action independently. */
export const DecrementOnly: StoryObj<typeof meta> = { args: { decrement: true, defaultValue: 4 } }

/** Stack both arrows at the end of the input. */
export const Orientation: StoryObj<typeof meta> = { args: { increment: true, decrement: true, orientation: 'vertical', defaultValue: 4 } }

/** Give an empty field a hint. */
export const Placeholder: StoryObj<typeof meta> = { args: { placeholder: 'Seats' } }

/** Compare highlighted fields in each semantic color. */
export const Color: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid w-64 gap-3' }, FIELD_COLORS.map(color => h(Numeric, { ...args, color, highlight: true, defaultValue: 8, 'aria-label': color }))),
}

/** Compare the surface variants inherited from Field. */
export const Variant: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid w-64 gap-3' }, FIELD_VARIANTS.map(variant => h(Numeric, { ...args, variant, defaultValue: 8, 'aria-label': variant }))),
}

/** Check alignment across all five field sizes. */
export const Size: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid w-64 gap-3' }, UI_SIZES.map(size => h(Numeric, { ...args, size, defaultValue: 8, 'aria-label': size }))),
}

/** Disable typing and both buttons. */
export const Disabled: StoryObj<typeof meta> = { args: { increment: true, decrement: true, disabled: true, defaultValue: 6 } }

/** Lock the input and both step buttons while a change is pending. */
export const Loading: StoryObj<typeof meta> = { args: { loading: true, increment: true, decrement: true, defaultValue: 6 } }

/** Keep decrement available while increment is pending. */
export const LoadingIncrement: StoryObj<typeof meta> = {
    render: args => () => h(Numeric, { ...args, class: 'w-64', 'aria-label': 'Quantity', defaultValue: 6, increment: { loading: true }, decrement: true }),
}

/** Keep increment available while decrement is pending. */
export const LoadingDecrement: StoryObj<typeof meta> = {
    render: args => () => h(Numeric, { ...args, class: 'w-64', 'aria-label': 'Quantity', defaultValue: 6, increment: true, decrement: { loading: true } }),
}

/** Customize each action with Button props. */
export const IncrementDecrement: StoryObj<typeof meta> = { render: args => () => h(Numeric, { ...args, class: 'w-64', 'aria-label': 'Quantity', defaultValue: 3, increment: { color: 'success', variant: 'soft' }, decrement: { color: 'error', variant: 'soft' } }) }

/** Replace the controls with animated arrows. */
export const IncrementDecrementIcons: StoryObj<typeof meta> = { args: { increment: true, decrement: true, incrementIcon: 'arrow-up', decrementIcon: 'arrow-down', defaultValue: 5 } }

/** Use two decimal places with a comma separator. */
export const Decimal: StoryObj<typeof meta> = { args: { locale: 'ru-RU', defaultValue: 12.25, step: 0.25, formatOptions: { minimumFractionDigits: 2 } } }

/** Display a fraction as a percentage. */
export const Percentage: StoryObj<typeof meta> = { args: { defaultValue: 0.25, min: 0, max: 1, step: 0.01, formatOptions: { style: 'percent' } } }

/** Format a price in US dollars. */
export const Currency: StoryObj<typeof meta> = { args: { defaultValue: 1240, locale: 'en-US', formatOptions: { style: 'currency', currency: 'USD' } } }

/** Use keyboard input alone. */
export const WithoutButtons: StoryObj<typeof meta> = { args: { increment: false, decrement: false, placeholder: 'Quantity' } }

/** Write a number into the form model and show a validation error above ten. */
export const WithinFieldForm: StoryObj<typeof meta> = {
    render: args => {
        const model = ref<{ seats?: number }>({ seats: 3 })
        return () => h(UIForm, { class: 'grid w-64 gap-3', modelValue: model.value, 'onUpdate:modelValue': value => { model.value = value } }, () => [
            h(UIFieldForm, { label: 'Seats', name: 'seats', error: (model.value.seats ?? 0) > 10 ? 'Choose up to ten seats.' : undefined }, () =>
                h(Numeric, { ...args, name: 'seats', min: 1, max: 10, allowInvalid: true })),
            h('output', { class: 'font-mono text-sm' }, JSON.stringify(model.value)),
        ])
    },
}

/** Supply custom actions through both slots. */
export const Slots: StoryObj<typeof meta> = {
    render: args => () => h(Numeric, { ...args, class: 'w-64', 'aria-label': 'Quantity', increment: true, decrement: true, defaultValue: 4 }, {
        increment: () => h(UIButton, { size: 'xs', variant: 'link', label: 'More' }),
        decrement: () => h(UIButton, { size: 'xs', variant: 'link', label: 'Less' }),
    }),
}

/** Keep surrounding text separate from the editable value. */
export const Affixes: StoryObj<typeof meta> = { args: { prefix: '$', suffix: 'USD', defaultValue: 25, min: 0, max: 100 } }

/** Enforce both limits while typing or pasting, including multi-digit bounds. */
export const Limits: StoryObj<typeof meta> = { args: { min: 10, max: 250, placeholder: '10–250', suffix: 'GB' } }
