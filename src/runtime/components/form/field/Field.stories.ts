import Form from '@nuxt/ui/components/Form.vue'
import { useClipboard } from '@vueuse/core'
import { computed, h, onScopeDispose, ref } from 'vue'
import { FIELD_COLORS, FIELD_VARIANTS } from '../../../storybook/const'
import { UI_SIZES } from '../../../ui.const'
import Button from '../../element/button/Button.vue'
import Icon from '../../element/icon/Icon.vue'
import Progress from '../../element/progress/Progress.vue'
import FieldForm from '../field-form/FieldForm.vue'
import { FIELD_TYPES } from './Field.const'
import UIField from './Field.vue'
import type { ModelModifiers } from '@nuxt/ui'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

/** Labels and placeholder text for each supported field type. */
const FIELD_EXAMPLES = {
    text: { label: 'Project', placeholder: 'Catalog' },
    search: { label: 'Search', placeholder: 'Find a revision' },
    email: { label: 'Email', placeholder: 'team@example.org' },
    password: { label: 'Password', placeholder: 'Enter your password' },
    url: { label: 'URL', placeholder: 'https://example.org' },
    tel: { label: 'Phone', placeholder: '+1 202 555 0100' },
} satisfies Record<typeof FIELD_TYPES[number], { label: string, placeholder: string }>

/** Search states exposed in Storybook. */
const FIELD_SEARCH = ['idle', 'searching', 'found', 'empty', 'failed', false]

const Field = UIField<UI.Icon.Name, string, ModelModifiers>

const meta = {
    title: 'Form/Field',
    component: Field,
    args: { placeholder: 'Search projects', icon: 'search', variant: 'outline', size: 'md' },
    argTypes: {
        size: { control: 'inline-radio', options: UI_SIZES },
        variant: { control: 'inline-radio', options: FIELD_VARIANTS },
        color: { control: 'select', options: FIELD_COLORS },
        disabled: { control: 'boolean' },
        loading: { control: 'boolean' },
        highlight: { control: 'boolean' },
        type: { control: 'select', options: FIELD_TYPES },
    },
    render: args => () => h(FieldForm, { label: 'Project', class: 'max-w-full sm:w-80' }, () => h(Field, args)),
} satisfies Meta<typeof Field>

/** Inspect the native input in both themes. */
export default meta

/** Type and tab through a single field. */
export const Default: StoryObj<typeof meta> = {}

/** Check multiple leading and trailing poses. */
export const Icons: StoryObj<typeof meta> = {
    args: { icon: ['search', { name: 'layers-front-back', state: 'front', slot: 'trailing' }] },
}

/** Compare focus, typography and sizing at every density. */
export const Sizes: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-4 sm:w-80' },
        UI_SIZES.map(size =>
            h(Field, { ...args, size, placeholder: size.toUpperCase(), 'aria-label': size }))),
}

/** Compare surfaces on the selected background. */
export const Variants: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-4 sm:w-80' },
        FIELD_VARIANTS.map(variant =>
            h(Field, { ...args, variant, placeholder: variant, 'aria-label': variant }))),
}

/** Toggle password visibility without submitting the surrounding form. */
export const Password: StoryObj<typeof meta> = {
    args: { type: 'password', placeholder: 'Password', icon: undefined },
    render: args => () => h(Field, { ...args, autocomplete: 'current-password', 'aria-label': 'Password', class: 'sm:w-80' }),
}

/** Switch the controlled search pose directly from Storybook. */
export const Search: StoryObj<typeof meta> = {
    args: { type: 'search', icon: undefined, search: 'idle' },
    argTypes: { search: { control: 'radio', options: FIELD_SEARCH } },
}

/** Compare focus colors with persistent highlighting. */
export const Colors: StoryObj<typeof meta> = {
    args: { highlight: true },
    render: args => () => h('div', { class: 'grid gap-3 sm:w-96' },
        FIELD_COLORS.map(color =>
            h(Field, { ...args, color, placeholder: color, 'aria-label': color }))),
}

/** Compare the default spinner with a trailing indicator and a custom glyph. */
export const Loading: StoryObj<typeof meta> = {
    args: { loading: true },
    render: args => () => h('div', { class: 'grid gap-5 sm:w-96' }, [
        h(FieldForm, { label: 'Leading' }, () => h(Field, { ...args })),
        h(FieldForm, { label: 'Trailing' }, () => h(Field, { ...args, trailing: true })),
        h(FieldForm, { label: 'Custom indicator' }, () => h(Field, { ...args, loadingIcon: 'refresh' })),
    ]),
}

/** Compare keyboard selection in a read-only control with a disabled one. */
export const Access: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-5 sm:w-96' }, [
        h(FieldForm, { label: 'Read only' }, () => h(Field, { ...args, readonly: true, modelValue: 'Production' })),
        h(FieldForm, { label: 'Disabled' }, () => h(Field, { ...args, disabled: true, modelValue: 'Staging' })),
    ]),
}

/** Show an error supplied by the surrounding field. */
export const Error: StoryObj<typeof meta> = {
    render: args => () => h(FieldForm, {
        class: 'sm:w-96',
        label: 'Project name',
        error: 'This name is already taken.',
    }, () => h(Field, { ...args, icon: undefined, defaultValue: 'catalog' })),
}

/** Render a local avatar without loading a remote image. */
export const Avatar: StoryObj<typeof meta> = {
    args: { avatar: { alt: 'Sam Lee', color: 'neutral' }, placeholder: 'Write to Sam Lee', icon: undefined },
}

/** Compare all supported single-line text editors. */
export const Types: StoryObj<typeof meta> = {
    parameters: { layout: 'fullscreen' },
    render: args => () => h('div', { class: 'mx-auto grid max-w-3xl gap-5 p-5 sm:grid-cols-2 sm:p-10' },
        FIELD_TYPES.map(type => h(FieldForm, { label: FIELD_EXAMPLES[type].label, class: 'min-w-0' }, () =>
            h(Field, { ...args, type, placeholder: FIELD_EXAMPLES[type].placeholder, icon: undefined })))),
}

/** Clear the search query and restore keyboard focus. */
export const Clear: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const field = ref<{ inputRef?: HTMLInputElement }>()
            const state = ref<{ query?: string }>({ query: 'catalog' })
            const methods = {
                clear() {
                    state.value.query = undefined
                    field.value?.inputRef?.focus()
                },
            }

            return () => h(Field, {
                ...args,
                ref: field,
                class: 'w-80 max-w-full',
                'aria-label': 'Search projects',
                modelValue: state.value.query,
                'onUpdate:modelValue': (value: string) => { state.value.query = value },
                trailingIcon: state.value.query ? { name: 'x', label: 'Clear search', onClick: methods.clear } : undefined,
            })
        },
    }),
}

/** Copy a read-only value and announce the result. */
export const Copy: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const url = 'https://catalog.example.org'
            const messages = { idle: 'Copy URL', copied: 'Copied', failed: 'Copy failed' }
            const state = ref<{ result?: UI.Icon.State<'copy'>, open?: boolean, settled?: boolean }>({})
            let timer: number | undefined
            const { copy } = useClipboard({ legacy: true })
            const methods = {
                reset() {
                    state.value.result = undefined
                    state.value.open = undefined
                },
                settle(event: TransitionEvent) {
                    if (event.propertyName !== 'opacity' || !(event.target instanceof SVGPathElement)) return
                    state.value.settled = state.value.result ? true : undefined
                },
                async copy() {
                    try {
                        await copy(url)
                        state.value.result = 'copied'
                    } catch {
                        state.value.result = 'failed'
                    }
                    window.clearTimeout(timer)
                    state.value.open = true
                    timer = window.setTimeout(methods.reset, 2000)
                },
            }

            onScopeDispose(() => window.clearTimeout(timer))

            return () => h(FieldForm, { label: 'Public URL', class: 'sm:w-96', onTransitionend: methods.settle }, () => [
                h(Field, {
                    ...args,
                    readonly: true,
                    icon: undefined,
                    modelValue: url,
                    trailingIcon: {
                        name: 'copy',
                        speed: state.value.settled ? 1 : 2,
                        state: state.value.result ?? 'idle',
                        label: 'Copy URL',
                        onClick: methods.copy,
                        tooltip: {
                            text: messages[state.value.result ?? 'idle'],
                            open: !!state.value.open,
                            'onUpdate:open': (open: boolean) => { state.value.open = open || undefined },
                        },
                    },
                }),
                h('output', { class: 'sr-only' }, [
                    state.value.result === 'copied' && 'Copied',
                    state.value.result === 'failed' && 'Select and copy the URL manually.',
                ]),
            ])
        },
    }),
}

/** Count characters using the native maxlength constraint. */
export const CharacterLimit: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const state = ref<{ name?: string }>({})

            return () => h(FieldForm, { class: 'sm:w-80', label: 'Project name', hint: `${state.value.name?.length ?? 0} / 32` }, () =>
                h(Field, {
                    ...args,
                    placeholder: 'catalog',
                    icon: undefined,
                    maxlength: 32,
                    modelValue: state.value.name,
                    'onUpdate:modelValue': (value: string) => { state.value.name = value },
                }))
        },
    }),
}

/** Show which example password requirements are met as the user types. */
export const PasswordStrength: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const rules = [
                { label: 'At least 8 characters', pattern: /.{8}/ },
                { label: 'One uppercase letter', pattern: /[A-Z]/ },
                { label: 'One number', pattern: /\d/ },
                { label: 'One symbol', pattern: /[^a-zA-Z0-9\s]/ },
            ]

            const colors = ['neutral', 'error', 'warning', 'info', 'success'] as const
            const state = ref<{ password?: string }>({})
            const checks = computed<boolean[]>(() => rules.map(rule => !!state.value.password && rule.pattern.test(state.value.password)))
            const score = computed<number>(() => checks.value.filter(Boolean).length)

            return () => h('div', { class: 'grid w-80 max-w-full gap-3' }, [
                h(FieldForm, { label: 'New password' }, () => h(Field, {
                    ...args,
                    type: 'password',
                    autocomplete: 'new-password',
                    icon: undefined,
                    placeholder: 'Create a password',
                    modelValue: state.value.password,
                    'onUpdate:modelValue': (value: string) => { state.value.password = value },
                })),
                h(Progress, {
                    label: 'Password requirements met',
                    max: rules.length,
                    modelValue: score.value,
                    color: colors[score.value],
                    size: 'md',
                }),
                h('ul', { class: 'grid gap-1.5 text-sm', 'aria-live': 'polite' }, rules.map((rule, index) =>
                    h('li', { class: 'flex items-center gap-2' }, [
                        h(Icon<'square'>, {
                            name: 'square',
                            state: checks.value[index] ? 'checked' : 'unchecked',
                            size: 16,
                            class: checks.value[index] ? 'text-emerald-800 dark:text-jade' : 'text-soot/60 dark:text-ivory/60',
                        }),
                        h('span', { class: 'sr-only' }, checks.value[index] ? 'Met. ' : 'Missing. '),
                        rule.label,
                    ]))),
            ])
        },
    }),
}

/** Place a short hint beside the label through FieldForm. */
export const Hint: StoryObj<typeof meta> = {
    args: { placeholder: 'team@example.org', type: 'email', icon: undefined },
    render: args => () => h(FieldForm, { label: 'Backup email', hint: 'Optional', class: 'w-80 max-w-full' }, () =>
        h(Field, { ...args, autocomplete: 'email' })),
}

/** Submit an empty field, then enter a name to clear the required error. */
export const Required: StoryObj<typeof meta> = {
    args: { placeholder: 'catalog', icon: undefined },
    parameters: { layout: 'padded' },
    render: args => ({
        setup() {
            const form = ref<{ name?: string }>({})
            const state = ref<{ submitted?: boolean }>({})
            const methods = {
                validate() {
                    return form.value.name?.trim() ? [] : [{ name: 'name', message: 'Enter a project name.' }]
                },
                submit() {
                    state.value.submitted = true
                },
            }

            return () => h(Form, {
                validateOn: ['blur'],
                state: form.value,
                class: 'mx-auto grid max-w-80 gap-4 py-8',
                novalidate: true,
                validate: methods.validate,
                onSubmit: methods.submit,
            }, () => [
                h(FieldForm, { name: 'name', label: 'Project name', required: true }, () =>
                    h(Field, {
                        ...args,
                        required: true,
                        modelValue: form.value.name,
                        'onUpdate:modelValue': (value: string) => {
                            form.value.name = value
                            state.value.submitted = undefined
                        },
                    })),
                h(Button, { label: 'Continue', type: 'submit', block: true }),
                h('output', { class: 'text-sm' }, state.value.submitted && 'Project name accepted.'),
            ])
        },
    }),
}

/** Show accessories supplied entirely through props. */
export const Accessories: StoryObj<typeof meta> = {
    args: { placeholder: 'Message', badge: 'Draft', avatar: [{ alt: 'Alex Kim' }, { alt: 'Mira Chen' }], kbds: ['meta', 'Enter'], trailingIcon: { name: 'bell', tooltip: 'Notify team' } },
}

/** Keep surrounding text separate from the editable value. */
export const Affixes: StoryObj<typeof meta> = { args: { prefix: 'https://', suffix: '.dev', placeholder: 'workspace' } }
