import Form from '@nuxt/ui/components/Form.vue'
import { h, ref } from 'vue'
import { UI_SIZES } from '../../../ui.const'
import Button from '../../element/button/Button.vue'
import UIField from '../field/Field.vue'
import UITextarea from '../textarea/Textarea.vue'
import FieldForm from './FieldForm.vue'
import type { ModelModifiers } from '@nuxt/ui'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const Field = UIField<UI.Icon.Name, string, ModelModifiers>

const Textarea = UITextarea<UI.Icon.Name, string, ModelModifiers>

const meta = {
    title: 'Form/FieldForm',
    component: FieldForm,
    parameters: { layout: 'fullscreen' },
    decorators: [
        story => ({
            components: { Story: story() },
            template: '<div class="grid grid-cols-1 justify-items-center px-4 py-12"><Story /></div>',
        }),
    ],
    args: { name: 'project', label: 'Project name', hint: 'Required', description: 'Used in your public URL.', orientation: 'vertical' },
    argTypes: {
        orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
        error: { control: 'text' },
        size: { control: 'select', options: UI_SIZES },
    },
    render: args => () => h(FieldForm, { ...args, class: 'w-full max-w-sm' }, () =>
        h(Field, { placeholder: 'catalog', required: true })),
} satisfies Meta<typeof FieldForm>

/** Explore the relationship between label, description and validation. */
export default meta

/** Focus the input by activating its label. */
export const Default: StoryObj<typeof meta> = {}

/** Show a validation error in place of the hint below the control. */
export const Error: StoryObj<typeof meta> = { args: { error: 'Choose another project name.' } }

/** Submit an empty form, then correct the project name and submit again. */
export const NuxtForm: StoryObj<typeof meta> = {
    render: () => ({
        setup() {
            const form = ref<{ project?: string, notes?: string }>({})
            const state = ref<{ saved?: string }>({})
            const project = ref<{ inputRef?: HTMLInputElement }>()
            const methods = {
                validate() {
                    if (form.value.project?.trim()) return []
                    return [{ name: 'project', message: 'Enter a project name.' }]
                },
                invalid() {
                    requestAnimationFrame(() => project.value?.inputRef?.focus())
                },
                async save() {
                    await new Promise<void>(resolve => setTimeout(resolve, 850))
                    state.value.saved = form.value.project
                },
            }
            return () => h(Form, {
                validateOn: ['blur'],
                state: form.value,
                validate: methods.validate,
                onSubmit: methods.save,
                onError: methods.invalid,
                novalidate: true,
                class: 'grid gap-5 w-full max-w-sm',
            }, ({ loading }: { loading: boolean }) => [
                h(FieldForm, { label: 'Project name', name: 'project', required: true }, () =>
                    h(Field, {
                        ref: project,
                        placeholder: 'catalog',
                        required: true,
                        modelValue: form.value.project,
                        'onUpdate:modelValue': (value: string) => {
                            form.value.project = value
                            state.value.saved = undefined
                        },
                    })),
                h(FieldForm, { label: 'Revision notes', name: 'notes', hint: 'Optional' }, () =>
                    h(Textarea, {
                        rows: 2,
                        autoresize: true,
                        placeholder: 'Describe your changes',
                        modelValue: form.value.notes,
                        'onUpdate:modelValue': (value: string) => {
                            form.value.notes = value
                            state.value.saved = undefined
                        },
                    })),
                h(Button, { type: 'submit', label: 'Save project', block: true, loading }),
                h('output', { class: 'min-h-5 text-sm' }, state.value.saved && `Saved ${state.value.saved}`),
            ])
        },
    }),
}

/** Keep the hint by the label and the help below the editor. */
export const Help: StoryObj<typeof meta> = {
    args: { hint: 'Optional', help: 'You can change this later.' },
    render: args => () => h(FieldForm, { ...args, class: 'w-full max-w-sm' }, () => h(Field, { placeholder: 'catalog' })),
}

/** Place the label beside the control. */
export const Horizontal: StoryObj<typeof meta> = {
    args: { orientation: 'horizontal', description: undefined, hint: undefined },
}

/** Inherit the field size without specifying it on each input. */
export const Sizes: StoryObj<typeof meta> = {
    render: () => () => h('div', { class: 'grid gap-4 w-full max-w-sm' },
        UI_SIZES.map(size => h(FieldForm, {
            size,
            label: size.toUpperCase(),
        }, () => h(Field, { placeholder: 'Project name' })))),
}

/** Validate both fields on blur and on submit. */
export const Validation: StoryObj<typeof meta> = {
    render: () => ({
        setup() {
            const form = ref<{ email?: string, notes?: string }>({})
            const state = ref<{ sent?: boolean }>({})
            const methods = {
                validate() {
                    const errors = []
                    if (!form.value.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)) {
                        errors.push({ name: 'email', message: 'Enter a valid email address.' })
                    }
                    if (!form.value.notes || form.value.notes.trim().length < 10) {
                        errors.push({ name: 'notes', message: 'Enter at least 10 characters.' })
                    }
                    return errors
                },
                invalid(event: { errors: { id?: string }[] }) {
                    const id = event.errors[0]?.id
                    if (id) requestAnimationFrame(() => document.getElementById(id)?.focus())
                },
                async submit() {
                    await new Promise<void>(resolve => setTimeout(resolve, 900))
                    state.value.sent = true
                },
            }

            return () => h(Form, {
                validateOn: ['blur'],
                state: form.value,
                class: 'grid gap-5 w-full max-w-sm',
                novalidate: true,
                validate: methods.validate,
                onError: methods.invalid,
                onSubmit: methods.submit,
            }, ({ loading }: { loading: boolean }) => [
                h(FieldForm, { label: 'Reviewer', name: 'email', required: true }, () =>
                    h(Field, {
                        type: 'email',
                        required: true,
                        placeholder: 'team@example.org',
                        modelValue: form.value.email,
                        'onUpdate:modelValue': (value: string) => {
                            form.value.email = value
                            state.value.sent = undefined
                        },
                    })),
                h(FieldForm, { label: 'Review request', name: 'notes', required: true, hint: '10–200 characters' }, () =>
                    h(Textarea, {
                        required: true,
                        maxlength: 200,
                        rows: 3,
                        modelValue: form.value.notes,
                        'onUpdate:modelValue': (value: string) => {
                            form.value.notes = value
                            state.value.sent = undefined
                        },
                    })),
                h(Button, { type: 'submit', block: true, label: 'Request review', loading }),
                h('output', { class: 'min-h-5 text-sm' }, state.value.sent && 'Review requested.'),
            ])
        },
    }),
}

/** Simulate a server check on submit and map a nested error to the parent field. */
export const AsyncValidation: StoryObj<typeof meta> = {
    render: () => ({
        setup() {
            const form = ref<{ project?: string }>({ project: 'catalog' })
            const state = ref<{ available?: string }>({})
            const methods = {
                async validate() {
                    await new Promise<void>(resolve => setTimeout(resolve, 1100))
                    const name = form.value.project?.trim()
                    if (!name) return [{ name: 'project', message: 'Enter a project name.' }]
                    if (name.toLowerCase() === 'catalog') return [{ name: 'project.slug', message: 'This name is taken. Try catalog-dev.' }]
                    return []
                },
                submit() {
                    state.value.available = form.value.project
                },
            }

            return () => h(Form, {
                validateOn: [],
                class: 'grid gap-4 w-full max-w-sm',
                state: form.value,
                validate: methods.validate,
                novalidate: true,
                onSubmit: methods.submit,
            }, ({ loading }: { loading: boolean }) => [
                h(FieldForm, { label: 'Project name', name: 'project', errorPattern: /^project\./, required: true }, () =>
                    h(Field, {
                        required: true,
                        loading,
                        trailing: true,
                        modelValue: form.value.project,
                        'onUpdate:modelValue': (value: string) => {
                            form.value.project = value
                            state.value.available = undefined
                        },
                    })),
                h(Button, { type: 'submit', label: 'Check availability', loading, block: true }),
                h('output', { class: 'min-h-5 text-sm' }, state.value.available && `${state.value.available} is available.`),
            ])
        },
    }),
}

/** Keep the length limit beside the label and explain the value below the input. */
export const Hint: StoryObj<typeof meta> = {
    args: { label: 'Project slug', hint: '3–32 characters', description: undefined, help: 'Use lowercase letters, numbers and hyphens.' },
    render: args => () => h(FieldForm, { ...args, class: 'w-full max-w-sm' }, () =>
        h(Field, { placeholder: 'catalog', minlength: 3, maxlength: 32, pattern: '[a-z0-9\\-]+' })),
}
