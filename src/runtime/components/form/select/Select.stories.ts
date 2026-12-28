import { h, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { FIELD_COLORS, FIELD_VARIANTS } from '../../../storybook/const'
import { UI_SIZES } from '../../../ui.const'
import UIButton from '../../element/button/Button.vue'
import FieldForm from '../field-form/FieldForm.vue'
import FieldGroup from '../field-group/FieldGroup.vue'
import UISelect from './Select.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const items = ['Catalog', 'Dashboard', 'Infrastructure', 'Activity', 'Settings']
const meta = {
    title: 'Form/Select',
    component: UISelect,
    args: { items, placeholder: 'Choose a project', 'aria-label': 'Project', color: 'primary', variant: 'outline', size: 'md', class: 'w-72' },
    argTypes: {
        size: { control: 'inline-radio', options: UI_SIZES },
        variant: { control: 'inline-radio', options: FIELD_VARIANTS },
        color: { control: 'select', options: FIELD_COLORS },
        create: { control: 'boolean' },
        search: { control: 'boolean' },
        editable: { control: 'boolean' },
        multiple: { control: 'boolean' },
        disabled: { control: 'boolean' },
        loading: { control: 'boolean' },
    },
} satisfies Meta

/** Select existing values or type inline to find a suggestion. */
export default meta

/** Open the list and try “dashbord” to find Dashboard. */
export const Default: StoryObj = { args: { search: true } }

/** Type into the field to narrow suggestions. */
export const Editable: StoryObj = { args: { editable: true } }

/** Keep several projects selected at the same time. */
export const Multiple: StoryObj = { args: { multiple: true, defaultValue: items.slice(0, 2) } }

const projects = items.map((label, id) => ({ id, label, description: ['Production', 'Preview', 'Staging', 'Logs', 'Access'][id] }))

/** Keep the numeric project ID in the model while displaying the project name. */
export const ValueKey: StoryObj = {
    render: args => {
        const value = shallowRef<number>(0)
        return () => h('div', { class: 'grid gap-2' }, [
            h(UISelect<typeof projects, 'id'>, { ...args, items: projects, valueKey: 'id', modelValue: value.value, 'onUpdate:modelValue': id => { value.value = id } }),
            h('output', { class: 'text-sm text-muted' }, `Project ID ${ value.value}`),
        ])
    },
}

/** Compare the full range of field heights. */
export const Size: StoryObj = {
    render: args => () => h('div', { class: 'grid gap-3' }, UI_SIZES.map(size => h(UISelect<string[]>, { ...args, items, size, placeholder: size.toUpperCase(), icon: 'folder' }))),
}

/** Focus each field to compare the border colors. */
export const Color: StoryObj = {
    render: args => () => h('div', { class: 'grid gap-3' }, FIELD_COLORS.map(color => h(UISelect<string[]>, { ...args, items, color, placeholder: color, highlight: true }))),
}

/** Compare the same treatments used by Field. */
export const Variant: StoryObj = {
    render: args => () => h('div', { class: 'grid gap-3' }, FIELD_VARIANTS.map(variant => h(UISelect<string[]>, { ...args, items, variant, placeholder: variant }))),
}

/** Watch the search term while filtering the options. */
export const SearchTerm: StoryObj = {
    render: args => {
        const query = ref<string>('')
        return () => h('div', { class: 'grid gap-2' }, [
            h(UISelect<string[]>, { ...args, items, searchTerm: query.value, 'onUpdate:searchTerm': term => { query.value = term } }),
            h('output', { class: 'text-sm text-muted' }, query.value || 'No query'),
        ])
    },
}

/** Control the list from another button. */
export const Open: StoryObj = {
    render: args => {
        const open = ref<boolean>()
        return () => h('div', { class: 'grid gap-3' }, [
            h(UIButton, { label: 'Show projects', onClick: () => { open.value = true } }),
            h(UISelect<string[]>, { ...args, items, open: !!open.value, 'onUpdate:open': next => { open.value = next ? true : undefined } }),
        ])
    },
}

/** Type “Inastructure” to create a project alongside the Infrastructure suggestion. */
export const Create: StoryObj = { args: { create: true } }

/** Handle creation in the parent and select the new project. */
export const CreateItem: StoryObj = {
    args: { create: true },
    render: args => {
        const options = ref<string[]>([...items])
        const value = ref<string>()
        return () => h(UISelect<string[]>, {
            ...args, items: options.value, modelValue: value.value,
            'onUpdate:modelValue': next => { value.value = next },
            onCreate: name => {
                options.value.push(name)
                value.value = name
            },
        })
    },
}

/** Load a local fixture after a short delay. */
export const FetchedItems: StoryObj = {
    render: args => {
        const options = shallowRef<string[]>()
        let timer: ReturnType<typeof setTimeout>
        onMounted(() => { timer = setTimeout(() => { options.value = items }, 1200) })
        onUnmounted(() => clearTimeout(timer))
        return () => h(UISelect<string[]>, { ...args, items: options.value ?? [], disabled: !options.value, loading: !options.value })
    },
}

/** Choose a project and its environment in one group. */
export const Group: StoryObj = {
    render: args => () => h(FieldGroup, { label: 'Project actions' }, () => [
        h(UISelect<string[]>, { ...args, items, defaultValue: items[0] }),
        h(UISelect<string[]>, { ...args, items: ['Production', 'Preview'], 'aria-label': 'Environment', defaultValue: 'Preview', class: 'w-40', search: false }),
    ]),
}

/** Show a required field and its validation feedback. */
export const Validation: StoryObj = {
    render: args => {
        const value = shallowRef<string>()
        return () => h(FieldForm, { label: 'Project', required: true, error: value.value ? undefined : 'Select a project to continue.' }, () =>
            h(UISelect<string[], undefined, false, UI.Icon.Name, true>, { ...args, items, modelValue: value.value, 'onUpdate:modelValue': next => { value.value = next ?? undefined }, clear: true }))
    },
}

/** Read project descriptions below the names. */
export const Items: StoryObj = { args: { items: projects } }

/** Hide search for short lists. */
export const Search: StoryObj = { args: { search: false } }

/** Customize the search prompt. */
export const SearchInput: StoryObj = { args: { search: { placeholder: 'Find a project' } } }

/** Show a prompt before selection. */
export const Placeholder: StoryObj = { args: { placeholder: 'Assign a workspace' } }

/** Enter free text or choose a suggestion. */
export const Mode: StoryObj = { args: { editable: true, mode: 'autocomplete' } }

/** Remove a selected project with the minus icon. */
export const DeleteIcon: StoryObj = { args: { editable: true, multiple: true, defaultValue: items.slice(0, 2), deleteIcon: 'minus' } }

/** Open the list above the trigger. */
export const Content: StoryObj = { args: { content: { side: 'top', align: 'start' } } }

/** Connect the list to its trigger. */
export const Arrow: StoryObj = { args: { arrow: true } }

/** Play a leading icon on focus. */
export const Icon: StoryObj = { args: { icon: 'folder' } }

/** Use a different trigger icon. */
export const TrailingIcon: StoryObj = { args: { trailingIcon: 'search' } }

/** Identify the selected project with a heart. */
export const SelectedIcon: StoryObj = { args: { selectedIcon: 'heart', defaultValue: 'Dashboard' } }

/** Reset the selection. */
export const Clear: StoryObj = { args: { clear: true, defaultValue: 'Catalog' } }

/** Use a minus sign to reset the selection. */
export const ClearIcon: StoryObj = { args: { clear: true, clearIcon: 'minus', defaultValue: 'Catalog' } }

/** Identify the current owner. */
export const Avatar: StoryObj = { args: { avatar: { alt: 'Mira Chen' } } }

/** Show progress in the field. */
export const Loading: StoryObj = { args: { loading: true } }

/** Customize the loading animation. */
export const LoadingIcon: StoryObj = { args: { loading: true, loadingIcon: 'refresh' } }

/** Keep the current value read only. */
export const Disabled: StoryObj = { args: { defaultValue: 'Catalog', disabled: true } }

/** Separate groups and skip unavailable entries. */
export const ItemTypes: StoryObj = { args: { items: [[{ type: 'label', label: 'Projects' }, 'Catalog', 'Dashboard'], [{ type: 'label', label: 'Workspace' }, 'Activity', { type: 'separator' }, { label: 'Settings', disabled: true }]] } }

/** Show the project icon beside its label. */
export const ItemIcons: StoryObj = { args: { items: projects.map((project, index) => ({ ...project, icon: ['globe', 'gauge', 'database', 'activity', 'settings'][index] })) } }

/** Choose a team member. */
export const ItemAvatars: StoryObj = { args: { items: ['Mira Chen', 'Ira Kim', 'Leo Ray'].map(label => ({ label, avatar: { alt: label } })), placeholder: 'Choose an owner' } }

/** Show an environment status beside each option. */
export const ItemChips: StoryObj = { args: { items: projects.map(project => ({ ...project, chip: { color: project.id ? 'success' : 'warning' } })) } }

/** Focus the input to open suggestions. */
export const OpenOnFocus: StoryObj = { args: { editable: true, openOnFocus: true } }

/** Watch the chevron rotate as the list opens. */
export const RotatingIcon: StoryObj = { args: { icon: 'layers' } }

/** Search for Preview to find Dashboard. */
export const FilterFields: StoryObj = { args: { items: projects, filterFields: ['label', 'description'] } }

/** Keep externally ranked results while the query changes. */
export const IgnoreFilter: StoryObj = { args: { ignoreFilter: true } }

/** Scroll through ten thousand options. */
export const Virtualization: StoryObj = { args: { virtualize: true, items: Array.from({ length: 10000 }, (_, index) => `Project ${ index + 1}`) } }

/** Allow long options to set the panel width. */
export const FullContentWidth: StoryObj = { args: { items: ['Catalog', 'Infrastructure and deployment management'], theme: { content: 'w-max max-w-xs' }, class: 'w-48' } }

/** Search countries by name or code. */
export const CountryPicker: StoryObj = { args: { placeholder: 'Choose a country', filterFields: ['label', 'code'], items: [{ label: 'France', code: 'FR' }, { label: 'Canada', code: 'CA' }, { label: 'Japan', code: 'JP' }] } }

/** Change the shape of the trigger and panel. */
export const Theme: StoryObj = { args: { theme: { base: 'rounded-full', content: 'rounded-2xl' } } }

/** Explain when the list has no results. */
export const Empty: StoryObj = { args: { items: [] } }

/** Focus the input or choose a value to raise its label. */
export const FloatingLabel: StoryObj = {
    render: args => () => h(UISelect<string[]>, {
        ...args, items, editable: true, id: 'project-name', placeholder: ' ', theme: { base: 'peer' },
    }, {
        default: () => h('label', { for: 'project-name', class: 'pointer-events-none absolute start-3 top-0 -translate-y-1/2 bg-elevated px-1 text-xs text-muted transition-all duration-300 ease-settle peer-placeholder-shown:top-1/2 peer-placeholder-shown:text-base peer-focus:top-0 peer-focus:text-xs motion-reduce:transition-none' }, 'Project'),
    }),
}

/** Scroll to the last row to request the next page of projects. */
export const InfiniteScroll: StoryObj = {
    render: args => {
        const count = shallowRef<number>(20)
        const control = shallowRef<{ viewportRef?: HTMLElement }>()
        const load = (event: Event) => {
            const viewport = event.target
            if (viewport instanceof HTMLElement && viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 32) count.value += 20
        }
        return () => h(UISelect<string[]>, {
            ...args, ref: control, items: Array.from({ length: count.value }, (_, index) => `Project ${ index + 1}`),
            search: false, 'onUpdate:open': open => {
                if (open) requestAnimationFrame(() => control.value?.viewportRef?.addEventListener('scroll', load))
            },
        })
    },
}


/** Keep surrounding text separate from the editable value. */
export const Affixes: StoryObj = { args: { prefix: 'Project', suffix: 'EU', defaultValue: 'Catalog' } }

/** Keep the unit visible while typing in an editable select. */
export const EditableAffixes: StoryObj = { args: { editable: true, prefix: 'Project', suffix: 'EU' } }
