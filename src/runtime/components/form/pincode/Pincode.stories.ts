import Form from '@nuxt/ui/components/Form.vue'
import { h, ref } from 'vue'
import { FIELD_VARIANTS } from '../../../storybook/const'
import { UI_SIZES } from '../../../ui.const'
import { UI_COLORS } from '../../../ui.const'
import Button from '../../element/button/Button.vue'
import Icon from '../../element/icon/Icon.vue'
import FieldForm from '../field-form/FieldForm.vue'
import UIPincode from './Pincode.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const Pincode = UIPincode<'text' | 'number'>

const meta = {
    title: 'Form/Pincode',
    component: Pincode,
    args: { length: 5, size: 'md', type: 'text', color: 'primary', variant: 'outline' },
    argTypes: {
        length: { control: { type: 'range', min: 1, max: 10 } },
        type: { control: 'inline-radio', options: ['text', 'number'] },
        size: { control: 'inline-radio', options: UI_SIZES },
        color: { control: 'select', options: UI_COLORS },
        variant: { control: 'inline-radio', options: FIELD_VARIANTS },
        placeholder: { control: 'text' },
        mask: { control: 'boolean' },
        otp: { control: 'boolean' },
        loading: { control: 'boolean' },
        disabled: { control: 'boolean' },
        highlight: { control: 'boolean' },
    },
    render: args => () => h(Pincode, args),
} satisfies Meta<typeof Pincode>

/** Explore PinInput behavior with Iota field surfaces. */
export default meta

/** Bind the cells to a single array. */
export const Default: StoryObj<typeof meta> = {
    render: args => {
        const value = ref<string[]>([])
        return () => h(Pincode, { ...args, modelValue: value.value, 'onUpdate:modelValue': (code: string[]) => { value.value = code } })
    },
}

/** Initialize a partially completed code. */
export const DefaultValue: StoryObj<typeof meta> = { args: { defaultValue: ['1', '2', '3'] } }

/** Only accept digits. */
export const Type: StoryObj<typeof meta> = { args: { type: 'number' } }

/** Hide the entered code. */
export const Mask: StoryObj<typeof meta> = { args: { mask: true, defaultValue: ['1', '2', '3', '4', '5'] } }

/** Allow a device to suggest an incoming verification code. */
export const OTP: StoryObj<typeof meta> = { args: { otp: true, type: 'number', length: 6 } }

/** Display a hint inside each empty cell. */
export const Placeholder: StoryObj<typeof meta> = { args: { placeholder: '○' } }

/** Enter a six-character code. */
export const Length: StoryObj<typeof meta> = { args: { length: 6, placeholder: '○' } }

/** Insert a divider after every third cell. */
export const Separator: StoryObj<typeof meta> = { args: { length: 6, separator: 3, placeholder: '○' } }

/** Split a code at specific indexes. */
export const Positions: StoryObj<typeof meta> = { args: { length: 7, separator: [3, 4], placeholder: '○' } }

/** Replace the default divider with a Vadivam icon. */
export const SeparatorSlot: StoryObj<typeof meta> = {
    args: Separator.args,
    render: args => () => h(Pincode, args, { separator: () => h(Icon, { name: 'minus', size: 16 }) }),
}

/** Compare highlighted borders in each semantic color. */
export const Colors: StoryObj<typeof meta> = {
    args: { highlight: true, placeholder: '○' },
    render: args => () => h('div', { class: 'grid gap-4' }, UI_COLORS.map(color => h(Pincode, { ...args, color, 'aria-label': color }))),
}

/** Compare field surfaces and focus. */
export const Variants: StoryObj<typeof meta> = {
    args: { color: 'neutral', placeholder: '○' },
    render: args => () => h('div', { class: 'grid gap-4' }, FIELD_VARIANTS.map(variant => h(Pincode, { ...args, variant, 'aria-label': variant }))),
}

/** Compare the shared control sizes. */
export const Sizes: StoryObj<typeof meta> = {
    args: { placeholder: '○' },
    render: args => () => h('div', { class: 'grid gap-4 justify-items-center' }, UI_SIZES.map(size => h(Pincode, { ...args, size, 'aria-label': size }))),
}

/** Prevent entry. */
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true, placeholder: '○' } }

/** Keep the code visible while verification is pending. */
export const Loading: StoryObj<typeof meta> = {
    args: { loading: true, length: 6, separator: 3, defaultValue: Array.from('123456') },
}

/** Submit a partial, incorrect or correct code through Nuxt Form. */
export const Validation: StoryObj<typeof meta> = {
    render: () => ({
        setup() {
            const form = ref<{ clear: (name: string) => void; setErrors: (errors: { name: string; message: string }[]) => void }>()
            const data = ref<{ code: (number | undefined)[] }>({ code: [] })
            const state = ref<{ verified?: boolean }>({})
            const methods = {
                update(code: (number | undefined)[]) {
                    data.value.code = code
                    state.value.verified = undefined
                    form.value?.clear('code')
                },
                validate() {
                    if (data.value.code.join('').length !== 6) return [{ name: 'code', message: 'Enter all six digits.' }]
                    return []
                },
                async verify() {
                    await new Promise(resolve => setTimeout(resolve, 1500))
                    if (data.value.code.join('') !== '123456') {
                        form.value?.setErrors([{ name: 'code', message: 'Incorrect code. Try again.' }])
                        return
                    }
                    state.value.verified = true
                },
            }

            return () => h(Form, {
                ref: form,
                state: data.value,
                validate: methods.validate,
                validateOn: [],
                onSubmit: methods.verify,
                class: 'grid gap-4',
                novalidate: true,
            }, ({ loading }: { loading: boolean }) => [
                h(FieldForm, { label: 'Verification code', name: 'code', required: true, hint: 'Try 123456' }, () =>
                    h(UIPincode<'number'>, {
                        type: 'number',
                        length: 6,
                        separator: 3,
                        otp: true,
                        loading,
                        color: state.value.verified ? 'success' : 'primary',
                        highlight: state.value.verified,
                        modelValue: data.value.code,
                        'onUpdate:modelValue': methods.update,
                    })),
                h(Button, { type: 'submit', block: true, loading, label: state.value.verified ? 'Verified' : 'Verify', color: state.value.verified ? 'success' : 'neutral', disabled: state.value.verified }),
                h('output', { class: 'sr-only' }, loading ? 'Verifying code' : undefined),
            ])
        },
    }),
}

/** Keep surrounding text separate from the editable value. */
export const Affixes: StoryObj<typeof meta> = { args: { prefix: 'ID', suffix: 'OTP' } }
