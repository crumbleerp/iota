import { h, ref } from 'vue'
import { BUTTON_VARIANTS } from '../../../storybook/const'
import { UI_COLORS, UI_ORIENTATIONS, UI_SIZES } from '../../../ui.const'
import UIForm from '../form/Form.vue'
import { TOGGLE_DEFAULTS } from '../toggle/Toggle.const'
import UIToggle from '../toggle/Toggle.vue'
import ToggleGroup from './ToggleGroup.vue'
import type { ToggleGroup as Group } from './ToggleGroup.types'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const Control = ToggleGroup<Group.Item>
const periods: Group.Item[] = [
    { label: 'Day', value: 'day' },
    { label: 'Week', value: 'week' },
    { label: 'Month', value: 'month' },
]
const formats: Group.Item[] = [
    { icon: 'bold', value: 'bold', 'aria-label': 'Bold', tooltip: 'Bold' },
    { icon: 'italic', value: 'italic', 'aria-label': 'Italic', tooltip: 'Italic' },
    { icon: 'underline', value: 'underline', 'aria-label': 'Underline', tooltip: 'Underline' },
]
const meta = {
    title: 'Form/ToggleGroup',
    component: Control,
    args: {
        ...TOGGLE_DEFAULTS, label: 'Alignment', defaultValue: 'left', type: 'single', color: 'neutral', size: 'md',
        items: [
            { value: 'left', icon: 'text-align-start', 'aria-label': 'Align left' },
            { value: 'center', icon: 'text-align-center', 'aria-label': 'Center' },
            { value: 'right', icon: 'text-align-end', 'aria-label': 'Align right' },
        ],
    },
    argTypes: {
        orientation: { control: 'inline-radio', options: UI_ORIENTATIONS },
        type: { control: 'inline-radio', options: ['single', 'multiple'] },
        variant: { control: 'select', options: BUTTON_VARIANTS },
        activeVariant: { control: 'select', options: BUTTON_VARIANTS },
        color: { control: 'select', options: UI_COLORS },
        activeColor: { control: 'select', options: UI_COLORS },
        size: { control: 'inline-radio', options: UI_SIZES },
    },
} satisfies Meta<typeof Control>

/** Select one or several buttons with keyboard navigation. */
export default meta

/** Switch alignment or press the selected item again to clear it. */
export const Default: StoryObj<typeof meta> = {}
/** Render a labelled group with an initial selection. */
export const Items: StoryObj<typeof meta> = { args: { label: 'Period', items: periods, defaultValue: 'week' } }
/** Control the value from outside the group. */
export const Controlled: StoryObj<typeof meta> = {
    render: args => {
        const value = ref<Group.Value>('left')
        return () => h('div', { class: 'grid justify-items-center gap-3' }, [
            h(Control, { ...args, modelValue: value.value, 'onUpdate:modelValue': next => { value.value = next } }),
            h('output', { class: 'font-mono text-sm' }, String(value.value ?? 'No selection')),
        ])
    },
}
/** Select any combination of text styles. */
export const Multiple: StoryObj<typeof meta> = { args: { label: 'Text styles', type: 'multiple', items: formats, defaultValue: ['bold', 'italic'] } }
/** Navigate with the up and down arrows. */
export const Orientation: StoryObj<typeof meta> = { args: { ...Items.args, orientation: 'vertical' } }
/** Move the selection inside a single Menu surface. */
export const Attached: StoryObj<typeof meta> = { args: { ...Items.args, attached: true, activeColor: 'neutral', activeVariant: 'solid' } }
/** Keep at least one value selected. */
export const Required: StoryObj<typeof meta> = { args: { ...Items.args, required: true } }
/** Group adjacent selected items on one shared surface. */
export const AttachedMultiple: StoryObj<typeof meta> = { args: { ...Multiple.args, attached: true } }
/** Change the color of the selected period. */
export const Color: StoryObj<typeof meta> = { args: { ...Items.args, activeColor: 'success' } }
/** Combine outlined and solid buttons. */
export const Variant: StoryObj<typeof meta> = { args: { ...Items.args, variant: 'outline', activeVariant: 'solid' } }
/** Scale the entire group. */
export const Size: StoryObj<typeof meta> = { args: { ...Items.args, size: 'xl' } }
/** Disable the entire selection. */
export const Disabled: StoryObj<typeof meta> = { args: { ...Items.args, disabled: true } }
/** Skip the unavailable period with the arrow keys. */
export const DisabledItem: StoryObj<typeof meta> = { args: { ...Items.args, defaultValue: 'day', items: periods.map(item => ({ ...item, disabled: item.value === 'week' })) } }
/** Read labels and numeric values from a custom record. */
export const Keys: StoryObj<typeof meta> = { args: { label: 'Interval', labelKey: 'title', valueKey: 'minutes', items: [{ title: '15 min', minutes: 15 }, { title: '30 min', minutes: 30 }], defaultValue: 15 } }
/** Bind both controls to a shared form by name. */
export const Form: StoryObj<typeof meta> = {
    render: () => {
        const model = ref<Record<string, unknown>>({ period: 'week' })
        return () => h(UIForm, { class: 'grid justify-items-center gap-3', modelValue: model.value, 'onUpdate:modelValue': value => { model.value = value } }, {
            default: () => [
                h(UIToggle, { name: 'digest', label: 'Email digest', icon: 'mail' }),
                h(Control, { name: 'period', items: periods, label: 'Period' }),
                h('output', { class: 'font-mono text-sm' }, JSON.stringify(model.value)),
            ],
        })
    },
}
/** Round the Menu surface and its controls. */
export const Theme: StoryObj<typeof meta> = { args: { ...Items.args, theme: { root: 'rounded-full', item: 'rounded-full' }, attached: true } }

/** Combine individual portraits, a team, shortcuts, badges and status indicators in Menu items. */
export const Accessories: StoryObj<typeof meta> = {
    args: {
        label: 'Recipients', orientation: 'vertical', attached: true, type: 'multiple', defaultValue: ['mira'],
        items: [
            { value: 'mira', label: 'Mira', avatar: { alt: 'Mira Chen', color: 'info' }, tooltip: 'Mira Chen', kbds: ['meta', '1'] },
            {
                value: 'team', label: 'Team', badge: 3, tooltip: 'All team members', kbds: ['meta', '2'],
                avatar: [{ alt: 'Alex Kim', color: 'success' }, { alt: 'Sam Lee', color: 'warning' }, { alt: 'Noa Park', color: 'error' }],
            },
            { value: 'inbox', label: 'Inbox', icon: 'mail', chip: { color: 'error' }, tooltip: 'Shared inbox', kbds: ['meta', '3'] },
        ],
    },
}
