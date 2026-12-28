import Form from '@nuxt/ui/components/Form.vue'
import { h, ref } from 'vue'
import { UI_COLORS, UI_SIZES } from '../../../ui.const'
import Button from '../../element/button/Button.vue'
import FieldForm from '../field-form/FieldForm.vue'
import { SWITCH_ICONS } from './Switch.const'
import UISwitch from './Switch.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const Switch = UISwitch<boolean, 'check' | 'x' | 'refresh'>

const meta = {
    title: 'Form/Switch',
    component: Switch,
    args: { label: 'Deployment alerts', size: 'md', color: 'primary' },
    argTypes: {
        color: { control: 'select', options: UI_COLORS },
        size: { control: 'inline-radio', options: UI_SIZES },
        checkedIcon: { control: 'text' },
        uncheckedIcon: { control: 'text' },
        loadingIcon: { control: 'text' },
        disabled: { control: 'boolean' },
        required: { control: 'boolean' },
        loading: { control: 'boolean' },
        highlight: { control: 'boolean' },
    },
} satisfies Meta<typeof Switch>

/** Toggle a setting with immediate feedback. */
export default meta

/** Click the label or press Space to change the controlled preference. */
export const Default: StoryObj<typeof meta> = {
    render: args => {
        const enabled = ref<boolean>(false)
        return () => h(Switch, { ...args, modelValue: enabled.value, 'onUpdate:modelValue': value => { enabled.value = value } })
    },
}

/** Start enabled and let the switch own its state. */
export const DefaultValue: StoryObj<typeof meta> = { args: { defaultValue: true } }

/** Associate the label with the control. */
export const Label: StoryObj<typeof meta> = { args: { label: 'Automatic backups' } }

/** Mark a preference required for submission. */
export const Required: StoryObj<typeof meta> = { args: { required: true, label: 'Enable recovery' } }

/** Explain the effect of enabling this setting. */
export const Description: StoryObj<typeof meta> = { args: { description: 'Notify me when a release goes live.' } }

/** Play the incoming state icon on each change. */
export const Icon: StoryObj<typeof meta> = { args: { ...SWITCH_ICONS, defaultValue: true } }

/** Keep the current value visible while saving. */
export const Loading: StoryObj<typeof meta> = { args: { loading: true, defaultValue: true } }

/** Show a custom loader inside the thumb. */
export const LoadingIcon: StoryObj<typeof meta> = { args: { ...Loading.args, loadingIcon: 'refresh' } }

/** Compare all seven semantic colors. */
export const Color: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-3' }, UI_COLORS.map(color =>
        h(Switch, { ...args, color, label: color, defaultValue: true, class: 'capitalize' }))),
}

/** Compare each supported control size. */
export const Size: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-3' }, UI_SIZES.map(size =>
        h(Switch, { ...args, ...SWITCH_ICONS, size, label: size.toUpperCase(), defaultValue: true }))),
}

/** Keep an organization policy visible and read-only. */
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true, defaultValue: true, description: 'Managed by your organization.' } }

/** Use formatted text in both label and description. */
export const Slots: StoryObj<typeof meta> = {
    render: args => () => h(Switch, args, {
        label: () => 'Daily backups',
        description: () => ['Keep the last ', h('strong', 'seven days'), '.'],
    }),
}

/** Reject an incomplete setting through Nuxt Form. */
export const Validation: StoryObj<typeof meta> = {
    render: () => {
        const data = ref<{ recovery: boolean }>({ recovery: false })
        const state = ref<{ saved?: boolean }>({})
        return () => h(Form, {
            class: 'grid gap-4', state: data.value, novalidate: true,
            validate: () => data.value.recovery ? [] : [{ name: 'recovery', message: 'Enable recovery to continue.' }],
            onSubmit: () => { state.value.saved = true },
        }, () => [
            h(FieldForm, { name: 'recovery' }, () => h(Switch, {
                label: 'Enable recovery', required: true, modelValue: data.value.recovery,
                'onUpdate:modelValue': value => {
                    data.value.recovery = value
                    state.value.saved = undefined
                },
            })),
            h(Button, { type: 'submit', label: state.value.saved ? 'Saved' : 'Continue', disabled: state.value.saved }),
        ])
    },
}

/** Adjust the spacing for a detailed preference. */
export const Theme: StoryObj<typeof meta> = {
    args: { ...Description.args, ...Icon.args, color: 'success', theme: { wrapper: 'ms-4', label: 'font-semibold' } },
}
