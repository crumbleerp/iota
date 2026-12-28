import Form from '@nuxt/ui/components/Form.vue'
import { h, ref } from 'vue'
import { UI_COLORS, UI_SIZES } from '../../../ui.const'
import Button from '../../element/button/Button.vue'
import FieldForm from '../field-form/FieldForm.vue'
import { CHECKBOX_INDICATORS, CHECKBOX_VARIANTS } from './Checkbox.const'
import UICheckbox from './Checkbox.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const Checkbox = UICheckbox<boolean, 'heart' | 'plus' | 'check' | 'minus'>

const meta = {
    title: 'Form/Checkbox',
    component: Checkbox,
    args: { label: 'Deployment notifications', color: 'primary', size: 'md', variant: 'list', indicator: 'start' },
    argTypes: {
        size: { control: 'inline-radio', options: UI_SIZES },
        variant: { control: 'inline-radio', options: CHECKBOX_VARIANTS },
        indicator: { control: 'inline-radio', options: CHECKBOX_INDICATORS },
        color: { control: 'select', options: UI_COLORS },
        icon: { control: 'text' },
        indeterminateIcon: { control: 'text' },
        required: { control: 'boolean' },
        disabled: { control: 'boolean' },
        highlight: { control: 'boolean' },
    },
    render: args => () => h(Checkbox, args),
} satisfies Meta<typeof Checkbox>

/** Select an independent option with a native form value. */
export default meta

/** Toggle a controlled preference by clicking its label or pressing Space. */
export const Default: StoryObj<typeof meta> = {
    render: args => {
        const enabled = ref<boolean | 'indeterminate'>(false)
        return () => h(Checkbox, { ...args, modelValue: enabled.value, 'onUpdate:modelValue': value => { enabled.value = value } })
    },
}

/** Start selected and let the control manage subsequent changes. */
export const DefaultValue: StoryObj<typeof meta> = { args: { defaultValue: true } }

/** A partially selected set becomes checked on the next activation. */
export const Indeterminate: StoryObj<typeof meta> = { args: { defaultValue: 'indeterminate', label: 'All environments' } }

/** Replace the mixed-state dash with a plus. */
export const IndeterminateIcon: StoryObj<typeof meta> = { args: { ...Indeterminate.args, indeterminateIcon: 'plus' } }

/** Associate text with the checkbox without a separate field label. */
export const Label: StoryObj<typeof meta> = { args: { label: 'Remember this device' } }

/** Mark a required choice for assistive technology and sighted users. */
export const Required: StoryObj<typeof meta> = { args: { label: 'I accept the terms', required: true } }

/** Explain the effect of a choice under its label. */
export const Description: StoryObj<typeof meta> = { args: { description: 'Send an email when a deployment finishes.' } }

/** Show a heart for a saved project. */
export const Icon: StoryObj<typeof meta> = { args: { label: 'Favorite project', icon: 'heart', defaultValue: true } }

/** Compare the seven semantic colors. */
export const Color: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-3' }, UI_COLORS.map(color =>
        h(Checkbox, { ...args, color, defaultValue: true, label: color, class: 'capitalize' }))),
}

/** Compare standalone and card layouts. */
export const Variant: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-5' }, CHECKBOX_VARIANTS.map(variant =>
        h(Checkbox, { ...args, variant, defaultValue: true, description: 'Notify me about production releases.' }))),
}

/** Compare indicator and text sizes. */
export const Size: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-4' }, UI_SIZES.map(size =>
        h(Checkbox, { ...args, size, defaultValue: true, label: size.toUpperCase() }))),
}

/** Place the indicator on either side or use the whole card as the indicator. */
export const Indicator: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid w-72 max-w-full gap-3' }, CHECKBOX_INDICATORS.map(indicator =>
        h(Checkbox, { ...args, variant: 'card', indicator, icon: 'heart', defaultValue: true, label: 'Favorite project' }))),
}

/** Keep an unavailable preference readable without allowing changes. */
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true, defaultValue: true, description: 'Managed by your organization.' } }

/** Add emphasis within the description slot. */
export const Slots: StoryObj<typeof meta> = {
    render: args => () => h(Checkbox, args, {
        label: () => 'Watch this project',
        description: () => ['Send updates to ', h('strong', 'my inbox'), '.'],
    }),
}

/** Validate a required choice through Nuxt Form and FieldForm. */
export const Validation: StoryObj<typeof meta> = {
    render: () => {
        const data = ref<{ accepted: boolean | 'indeterminate' }>({ accepted: false })
        const state = ref<{ saved?: boolean }>({})
        return () => h(Form, {
            state: data.value,
            class: 'grid gap-4',
            novalidate: true,
            validate: () => data.value.accepted === true ? [] : [{ name: 'accepted', message: 'Accept the terms to continue.' }],
            onSubmit: () => { state.value.saved = true },
        }, () => [
            h(FieldForm, { name: 'accepted' }, () => h(Checkbox, {
                label: 'I accept the terms', required: true, modelValue: data.value.accepted,
                'onUpdate:modelValue': value => {
                    data.value.accepted = value
                    state.value.saved = undefined
                },
            })),
            h(Button, { type: 'submit', label: state.value.saved ? 'Accepted' : 'Continue', disabled: state.value.saved }),
        ])
    },
}

/** Tune a card through the theme prop. */
export const Theme: StoryObj<typeof meta> = {
    args: { variant: 'card', indicator: 'end', color: 'success', defaultValue: true, description: 'Production only', theme: { root: 'w-72 max-w-full rounded-xl p-5' } },
}
