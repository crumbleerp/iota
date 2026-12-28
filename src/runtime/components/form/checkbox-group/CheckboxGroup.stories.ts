import { h, ref } from 'vue'
import { UI_COLORS, UI_ORIENTATIONS, UI_SIZES } from '../../../ui.const'
import { CHECKBOX_INDICATORS } from '../checkbox/Checkbox.const'
import { CHECKBOX_GROUP_ITEMS as items, CHECKBOX_GROUP_VARIANTS } from './CheckboxGroup.const'
import CheckboxGroup from './CheckboxGroup.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const meta = {
    title: 'Form/CheckboxGroup',
    component: CheckboxGroup,
    args: { items: ['Email', 'Push', 'Inbox'], defaultValue: ['Email'], orientation: 'vertical', variant: 'list' },
    argTypes: {
        color: { control: 'select', options: UI_COLORS },
        size: { control: 'inline-radio', options: UI_SIZES },
        indicator: { control: 'inline-radio', options: CHECKBOX_INDICATORS },
        variant: { control: 'inline-radio', options: CHECKBOX_GROUP_VARIANTS },
        orientation: { control: 'inline-radio', options: UI_ORIENTATIONS },
        disabled: { control: 'boolean' },
        max: { control: 'number' },
    },
} satisfies Meta<typeof CheckboxGroup>

/** Choose notification channels independently. */
export default meta

/** Toggle channels and read the controlled selection. */
export const Default: StoryObj<typeof meta> = {
    render: args => {
        const selected = ref<string[]>(['Email'])
        return () => h(CheckboxGroup, {
            ...args, modelValue: selected.value, legend: selected.value.join(', ') || 'No channels',
            'onUpdate:modelValue': (values: string[]) => { selected.value = values },
        })
    },
}

/** Start with a single channel selected. */
export const DefaultValue: StoryObj<typeof meta> = {}

/** Pair each value with a title and supporting description. */
export const Items: StoryObj<typeof meta> = { args: { items, defaultValue: ['email'] } }

/** Use the identifiers and titles from your data directly. */
export const ValueKey: StoryObj<typeof meta> = {
    args: { items: items.map(item => ({ id: item.value, title: item.label })), valueKey: 'id', labelKey: 'title', defaultValue: ['push'] },
}

/** Name the set of available choices. */
export const Legend: StoryObj<typeof meta> = { args: { legend: 'Delivery channels', required: true } }

/** Apply a semantic tone to the selected controls. */
export const Color: StoryObj<typeof meta> = { args: { color: 'success', defaultValue: ['Email', 'Push'] } }

/** Compare independent rows, cards and connected table rows. */
export const Variant: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'flex flex-wrap justify-center gap-6' }, CHECKBOX_GROUP_VARIANTS.map(variant =>
        h(CheckboxGroup, { ...args, variant, legend: variant, class: 'w-44' }))),
}

/** Scale the indicators and labels together. */
export const Size: StoryObj<typeof meta> = { args: { size: 'xl' } }

/** Move between adjacent choices with the arrow keys. */
export const Orientation: StoryObj<typeof meta> = { args: { orientation: 'horizontal' } }

/** Replace the indicator with an icon above each label. */
export const Indicator: StoryObj<typeof meta> = {
    args: { variant: 'card', orientation: 'horizontal', indicator: 'hidden', items: items.map((item, index) => ({ ...item, icon: ['heart', 'bell', 'folder'][index] })), defaultValue: ['push'] },
}

/** Lock a whole group or a single option. */
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true } }

/** Select two channels, then deselect one to unlock the remaining option. */
export const Max: StoryObj<typeof meta> = { args: { max: 2, legend: 'Choose up to two channels' } }

/** Customize the fieldset through the group theme. */
export const Theme: StoryObj<typeof meta> = { args: { ...Items.args, variant: 'card', indicator: 'end', theme: { fieldset: 'gap-2' } } }
