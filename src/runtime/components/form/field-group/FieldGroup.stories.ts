import { h, ref } from 'vue'
import { UI_ORIENTATIONS, UI_SIZES } from '../../../ui.const'
import Badge from '../../element/badge/Badge.vue'
import Button from '../../element/button/Button.vue'
import Dropdown from '../../overlay/dropdown/Dropdown.vue'
import UIField from '../field/Field.vue'
import UITextarea from '../textarea/Textarea.vue'
import FieldGroup from './FieldGroup.vue'
import type { ModelModifiers } from '@nuxt/ui'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const Field = UIField<UI.Icon.Name, string, ModelModifiers>

/** Navigate revisions with labelled buttons or compact tooltip triggers. */
function renderRevisions(args: InstanceType<typeof FieldGroup>['$props'], hints = false) {
    const revision = ref<number>(42)
    return () => h('div', { class: 'grid justify-items-center gap-3' }, [
        h(FieldGroup, args, () => [
            h(Button, {
                tooltip: hints, label: hints ? undefined : 'Previous', leadingIcon: 'arrow-left', variant: 'outline',
                'aria-label': 'Previous revision', disabled: revision.value === 1, onClick: () => { revision.value-- },
            }),
            h(Button, {
                tooltip: hints, label: hints ? undefined : 'Next', trailingIcon: 'arrow-right', variant: 'outline',
                'aria-label': 'Next revision', onClick: () => { revision.value++ },
            }),
        ]),
        h('output', { class: 'text-sm text-muted tabular-nums' }, `Revision ${revision.value}`),
    ])
}

const meta = {
    title: 'Form/FieldGroup',
    component: FieldGroup,
    args: { label: 'Revisions', size: 'md', orientation: 'horizontal' },
    argTypes: {
        size: { control: 'inline-radio', options: UI_SIZES },
        orientation: { control: 'radio', options: UI_ORIENTATIONS },
    },
    render: args => renderRevisions(args),
} satisfies Meta<typeof FieldGroup>

/** Preview related controls as a single labelled group. */
export default meta

/** Join the inline edges in the current writing direction. */
export const Horizontal: StoryObj<typeof meta> = {}

/** Stack the controls without changing keyboard order. */
export const Vertical: StoryObj<typeof meta> = { args: { orientation: 'vertical' } }

/** Compare inherited button sizes. */
export const Sizes: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid justify-items-start gap-4' },
        UI_SIZES.map(size =>
            h(FieldGroup, { ...args, size, label: size }, () => [
                h(Button, { label: size.toUpperCase(), variant: 'outline' }),
                h(Button, { icon: 'refresh', 'aria-label': 'Refresh', variant: 'outline' }),
            ]))),
}

/** Join two independent text fields with a shared focus edge. */
export const Fields: StoryObj<typeof meta> = {
    args: { label: 'Revision range' },
    render: args => {
        const base = ref<string>()
        const head = ref<string>()
        return () => h(FieldGroup, { ...args, class: 'w-80 max-w-full' }, () => [
            h(Field, { 'aria-label': 'Base revision', placeholder: 'Base revision', name: 'base', modelValue: base.value, 'onUpdate:modelValue': value => { base.value = value } }),
            h(Field, { 'aria-label': 'Head revision', placeholder: 'Head revision', name: 'head', modelValue: head.value, 'onUpdate:modelValue': value => { head.value = value } }),
        ])
    },
}

const Textarea = UITextarea<UI.Icon.Name, string, ModelModifiers>

/** Edit a revision range in a horizontal row between two full-width fields. */
export const Nested: StoryObj<typeof meta> = {
    args: { label: 'Revision details', orientation: 'vertical' },
    render: args => {
        const project = ref<string>()
        const base = ref<string>()
        const head = ref<string>()
        const notes = ref<string>()

        return () => h(FieldGroup, { ...args, class: 'w-96 max-w-full' }, () => [
            h(Field, {
                placeholder: 'Project', 'aria-label': 'Project', icon: 'folder',
                modelValue: project.value, 'onUpdate:modelValue': value => { project.value = value },
            }),
            h(FieldGroup, { label: 'Revision range', orientation: 'horizontal' }, () => [
                h(Field, { 'aria-label': 'Base revision', placeholder: 'Base revision', modelValue: base.value, 'onUpdate:modelValue': value => { base.value = value } }),
                h(Field, { 'aria-label': 'Head revision', placeholder: 'Head revision', modelValue: head.value, 'onUpdate:modelValue': value => { head.value = value } }),
            ]),
            h(Textarea, {
                placeholder: 'Describe your changes', 'aria-label': 'Description', rows: 3, autoresize: true,
                modelValue: notes.value, 'onUpdate:modelValue': value => { notes.value = value },
            }),
        ])
    },
}

/** Edit revision notes and clear both fields to restore the original height. */
export const WithTextarea: StoryObj<typeof meta> = {
    args: { label: 'Revision notes', orientation: 'vertical' },
    render: args => {
        const title = ref<string>()
        const description = ref<string>()

        /** Reset both models so autoresize runs after clearing. */
        function clear() {
            title.value = undefined
            description.value = undefined
        }

        return () => h(FieldGroup, { ...args, class: 'w-80 max-w-full' }, () => [
            h(Field, {
                'aria-label': 'Title', name: 'title', placeholder: 'Revision title',
                modelValue: title.value, 'onUpdate:modelValue': value => { title.value = value },
            }),
            h(Textarea, {
                'aria-label': 'Description', name: 'description', placeholder: 'Describe your changes',
                rows: 3, autoresize: true, modelValue: description.value,
                'onUpdate:modelValue': value => { description.value = value },
            }),
            h(Button, { label: 'Clear', icon: 'x', variant: 'soft', disabled: !title.value && !description.value, onClick: clear }),
        ])
    },
}

/** Submit the search from either the keyboard or the adjacent action. */
export const WithField: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const query = ref<string>()
            const state = ref<{ query?: string }>({})
            const methods = {
                search(event: SubmitEvent) {
                    event.preventDefault()
                    state.value.query = new FormData(event.currentTarget as HTMLFormElement).get('query')?.toString()
                },
            }

            return () => h('form', { class: 'grid w-full max-w-96 gap-3', onSubmit: methods.search }, [
                h(FieldGroup, { ...args, label: 'Project search' }, () => [
                    h(Field, {
                        type: 'search', name: 'query', required: true, 'aria-label': 'Project', placeholder: 'Project name',
                        modelValue: query.value, 'onUpdate:modelValue': value => { query.value = value },
                    }),
                    h(Button, { label: 'Search', type: 'submit' }),
                ]),
                h('output', { class: 'min-h-6 text-sm wrap-anywhere' }, state.value.query && `Search query: ${state.value.query}`),
            ])
        },
    }),
}

/** Pair icon-only actions with accessible names and hover hints. */
export const WithTooltip: StoryObj<typeof meta> = {
    render: args => renderRevisions(args, true),
}

/** Change the primary action through a separate menu trigger. */
export const WithDropdownMenu: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const state = ref<{ target: string, deployed?: string }>({ target: 'Staging' })

            return () => h('div', { class: 'grid justify-items-start gap-3' }, [
                h(FieldGroup, { ...args, label: 'Deploy revision' }, () => [
                    h(Button, { label: `Deploy to ${state.value.target}`, variant: 'outline', onClick: () => { state.value.deployed = state.value.target } }),
                    h(Dropdown, {
                        items: ['Staging', 'Production'].map(label => ({ label, onSelect: () => { state.value.target = label } })),
                    }, () => h(Button, { icon: 'chevron-down', variant: 'outline', 'aria-label': 'Select environment' })),
                ]),
                h('output', { class: 'min-h-6 text-sm' }, state.value.deployed && `Deployed to ${state.value.deployed}`),
            ])
        },
    }),
}

/** Create a revision and announce the updated count. */
export const WithBadge: StoryObj<typeof meta> = {
    render: args => {
        const count = ref<number>(42)
        return () => h(FieldGroup, { ...args, label: 'Revisions' }, () => [
            h(Button, { label: 'Add revision', variant: 'outline', onClick: () => { count.value++ } }),
            h(Badge<UI.Icon.Name>, { label: count.value, variant: 'soft', 'aria-live': 'polite' }),
        ])
    },
}
