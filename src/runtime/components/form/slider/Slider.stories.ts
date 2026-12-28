import { h, ref } from 'vue'
import { UI_COLORS, UI_ORIENTATIONS, UI_SIZES } from '../../../ui.const'
import UIFieldForm from '../field-form/FieldForm.vue'
import UIForm from '../form/Form.vue'
import Slider from './Slider.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const Control = Slider<number | number[]>
const meta = {
    title: 'Form/Slider',
    component: Control,
    args: { min: 0, max: 100, step: 1, defaultValue: 60, size: 'md', color: 'primary', orientation: 'horizontal' },
    argTypes: {
        size: { control: 'inline-radio', options: UI_SIZES },
        color: { control: 'select', options: UI_COLORS },
        orientation: { control: 'inline-radio', options: UI_ORIENTATIONS },
        tooltip: { control: 'boolean' },
        disabled: { control: 'boolean' },
        inverted: { control: 'boolean' },
    },
    render: args => () => h('div', { class: args.orientation === 'vertical' ? 'h-64' : 'w-full max-w-xs' }, [
        h(Control, { ...args, 'aria-label': 'Volume' }),
    ]),
} satisfies Meta<typeof Control>

/** Select a value or a range by dragging or using the keyboard. */
export default meta

/** Click the track or focus the thumb and use the arrow keys. */
export const Default: StoryObj<typeof meta> = {}

/** Use Home and End to reach the lower and upper bounds. */
export const MinMax: StoryObj<typeof meta> = { args: { min: -20, max: 20, defaultValue: 5, tooltip: true } }

/** Snap to increments of five. */
export const Step: StoryObj<typeof meta> = { args: { step: 5, tooltip: true } }

/** Tab between the two ends of the selected interval. */
export const Multiple: StoryObj<typeof meta> = { args: { defaultValue: [25, 75], tooltip: true } }

/** Keep the ends at least two five-unit steps apart. */
export const MinStepsBetweenThumbs: StoryObj<typeof meta> = { args: { defaultValue: [30, 65], minStepsBetweenThumbs: 2, step: 5, tooltip: true } }

/** Move upward to increase the value. */
export const Orientation: StoryObj<typeof meta> = { args: { orientation: 'vertical', tooltip: true } }

/** Compare semantic fills on the same track. */
export const Color: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'w-full max-w-xs' }, UI_COLORS.map(color => h(Control, { ...args, color, 'aria-label': color }))),
}

/** Compare all five track and thumb sizes. */
export const Size: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'w-full max-w-xs' }, UI_SIZES.map(size => h(Control, { ...args, size, 'aria-label': size }))),
}

/** Hover or focus the thumb to see the current value. */
export const Tooltip: StoryObj<typeof meta> = { args: { tooltip: true } }

/** A disabled slider ignores pointer and keyboard input. */
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true } }

/** Reverse the direction of the scale. */
export const Inverted: StoryObj<typeof meta> = { args: { inverted: true, tooltip: true } }

/** Override the thumb shape using the theme slot. */
export const Theme: StoryObj<typeof meta> = { args: { theme: { thumb: 'rounded-md before:rounded-md' }, color: 'success', tooltip: true } }

/** Bind the slider to a named form value. */
export const WithinFieldForm: StoryObj<typeof meta> = {
    render: () => {
        const state = ref<{ volume: number }>({ volume: 45 })
        return () => h(UIForm<{ volume: number }>, {
            class: 'w-full max-w-xs', modelValue: state.value,
            'onUpdate:modelValue': value => { state.value = value },
        }, () => [
            h(UIFieldForm, { name: 'volume', label: 'Volume' }, () => h(Slider<number>, { name: 'volume', 'aria-label': 'Volume', tooltip: true })),
            h('output', { class: 'font-mono' }, JSON.stringify(state.value)),
        ])
    },
}
