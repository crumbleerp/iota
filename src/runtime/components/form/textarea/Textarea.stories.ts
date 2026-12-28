import { h, ref } from 'vue'
import { FIELD_COLORS, FIELD_VARIANTS } from '../../../storybook/const'
import { UI_SIZES } from '../../../ui.const'
import UIIcon from '../../element/icon/Icon.vue'
import FieldForm from '../field-form/FieldForm.vue'
import UITextarea from './Textarea.vue'
import type { ModelModifiers } from '@nuxt/ui'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const Textarea = UITextarea<UI.Icon.Name, string, ModelModifiers>

const meta = {
    title: 'Form/Textarea',
    component: Textarea,
    args: { placeholder: 'Describe your changes', rows: 3, size: 'md', variant: 'outline' },
    argTypes: {
        size: { control: 'inline-radio', options: UI_SIZES },
        variant: { control: 'inline-radio', options: FIELD_VARIANTS },
        autoresize: { control: 'boolean' },
        disabled: { control: 'boolean' },
        rows: { control: 'number' },
    },
    render: args => () => h(FieldForm, { label: 'Revision notes', class: 'sm:w-96' }, () => h(Textarea, args)),
} satisfies Meta<typeof Textarea>

/** Explore multiline editing with the same controls as Field. */
export default meta

/** Inspect manual resizing. */
export const Default: StoryObj<typeof meta> = {}

/** Grow from two lines up to six, then scroll. */
export const Autoresize: StoryObj<typeof meta> = { args: { autoresize: true, rows: 2, maxrows: 6 } }

/** Focus the editor to play both a slotted pose and a trailing icon. */
export const Icons: StoryObj<typeof meta> = {
    args: { trailingIcon: 'refresh' },
    render: args => () => h(Textarea, { ...args, class: 'sm:w-96', 'aria-label': 'Revision notes' }, {
        leading: () => h(UIIcon<'layers-front-back'>, { name: 'layers-front-back', state: 'back' }),
    }),
}

/** Clear the notes through a slotted icon and return focus to the editor. */
export const Clear: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const editor = ref<{ textareaRef?: HTMLTextAreaElement }>()
            const state = ref<{ notes?: string }>({ notes: 'Updated the deployment settings.' })
            const methods = {
                clear() {
                    state.value.notes = undefined
                    editor.value?.textareaRef?.focus()
                },
            }

            return () => h(Textarea, {
                ...args,
                ref: editor,
                'aria-label': 'Revision notes',
                class: 'sm:w-96',
                modelValue: state.value.notes,
                'onUpdate:modelValue': (value: string) => {
                    state.value.notes = value
                },
            }, {
                trailing: () => h(UIIcon<'x'>, {
                    name: 'x',
                    label: 'Clear notes',
                    disabled: args.disabled === true || !state.value.notes,
                    onClick: methods.clear,
                }),
            })
        },
    }),
}

/** Compare focus colors with persistent highlighting. */
export const Colors: StoryObj<typeof meta> = {
    args: { highlight: true, rows: 2 },
    render: args => () => h('div', { class: 'grid gap-3 sm:w-96' },
        FIELD_COLORS.map(color =>
            h(Textarea, { ...args, color, placeholder: color, 'aria-label': color }))),
}

/** Compare the default spinner with a trailing indicator and a custom glyph. */
export const Loading: StoryObj<typeof meta> = {
    args: { loading: true },
    render: args => () => h('div', { class: 'grid gap-5 sm:w-96' }, [
        h(FieldForm, { label: 'Leading' }, () => h(Textarea, { ...args })),
        h(FieldForm, { label: 'Trailing' }, () => h(Textarea, { ...args, trailing: true })),
        h(FieldForm, { label: 'Custom indicator' }, () => h(Textarea, { ...args, loadingIcon: 'refresh' })),
    ]),
}

/** Compare keyboard selection in a read-only control with a disabled one. */
export const Access: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-5 sm:w-96' }, [
        h(FieldForm, { label: 'Read only' }, () => h(Textarea, { ...args, readonly: true, modelValue: 'Production' })),
        h(FieldForm, { label: 'Disabled' }, () => h(Textarea, { ...args, disabled: true, modelValue: 'Staging' })),
    ]),
}

/** Show an error supplied by the surrounding field. */
export const Error: StoryObj<typeof meta> = {
    render: args => () => h(FieldForm, {
        class: 'sm:w-96',
        label: 'Revision notes',
        error: 'Describe the change in at least ten characters.',
    }, () => h(Textarea, { ...args, icon: undefined, defaultValue: 'Fix' })),
}

/** Render a local avatar without loading a remote image. */
export const Avatar: StoryObj<typeof meta> = {
    args: { avatar: { alt: 'Sam Lee', color: 'primary' }, placeholder: 'Write to Sam Lee' },
}

/** Compare fixed row counts. */
export const Rows: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-4 sm:w-96' }, [1, 3, 5].map(rows =>
        h(Textarea, { ...args, rows, placeholder: String(rows), 'aria-label': String(rows) }))),
}

/** Inspect the shared size scale. */
export const Sizes: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-4 sm:w-96' },
        UI_SIZES.map(size =>
            h(Textarea, { ...args, size, rows: 2, placeholder: size.toUpperCase(), 'aria-label': size }))),
}

/** Compare multiline surfaces. */
export const Variants: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-4 sm:w-96' },
        FIELD_VARIANTS.map(variant =>
            h(Textarea, { ...args, variant, rows: 2, placeholder: variant, 'aria-label': variant }))),
}

/** Show accessories supplied entirely through props. */
export const Accessories: StoryObj<typeof meta> = {
    args: { placeholder: 'Message', badge: 'Draft', avatar: [{ alt: 'Alex Kim' }, { alt: 'Mira Chen' }], kbds: ['meta', 'Enter'], trailingIcon: { name: 'bell', tooltip: 'Notify team' } },
}

/** Keep surrounding text separate from the editable value. */
export const Affixes: StoryObj<typeof meta> = { args: { prefix: 'Note', suffix: 'EN' } }
