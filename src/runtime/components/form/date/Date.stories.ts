import { CalendarDate, isWeekend } from '@internationalized/date'
import { h, shallowRef, type VNode } from 'vue'
import { FIELD_COLORS, FIELD_VARIANTS } from '../../../storybook/const'
import { UI_SIZES } from '../../../ui.const'
import Button from '../../element/button/Button.vue'
import Tabs from '../../navigation/tabs/Tabs.vue'
import Popover from '../../overlay/popover/Popover.vue'
import Calendar from '../calendar/Calendar.vue'
import FieldForm from '../field-form/FieldForm.vue'
import { DATE_FORMATS } from './Date.const'
import UIDate from './Date.vue'
import type { InputDateProps } from '@nuxt/ui'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const Field = UIDate<UI.Icon.Name, boolean>
const DATE_START = new CalendarDate(2026, 12, 14)
const DATE_END = new CalendarDate(2026, 12, 18)

const meta = {
    title: 'Form/Date',
    component: Field,
    args: { size: 'md', color: 'primary', variant: 'outline', 'aria-label': 'Release date' },
    argTypes: {
        size: { control: 'inline-radio', options: UI_SIZES },
        color: { control: 'select', options: FIELD_COLORS },
        variant: { control: 'inline-radio', options: FIELD_VARIANTS },
        disabled: { control: 'boolean' },
        readonly: { control: 'boolean' },
        loading: { control: 'boolean' },
        highlight: { control: 'boolean' },
        range: { control: 'boolean' },
    },
} satisfies Meta<typeof Field>

/** Edit a date or a range using localized keyboard segments. */
export default meta

/** Focus a segment and use the arrow keys to change its value. */
export const Default: StoryObj<typeof meta> = {}

/** Keep the selected date in the parent and display its ISO representation. */
export const Controlled: StoryObj<typeof meta> = {
    render: (args) => {
        const value = shallowRef<InputDateProps['modelValue']>(DATE_START)
        return () => h('div', { class: 'grid gap-2' }, [
            h(UIDate<UI.Icon.Name, false>, {
                ...args, range: false, defaultValue: undefined, modelValue: value.value,
                'onUpdate:modelValue': date => { value.value = date },
            }),
            h('output', { class: 'text-sm text-muted' }, value.value?.toString()),
        ])
    },
}

/** Switch the display format without changing the date. Edit a segment and switch again. */
export const Format: StoryObj<typeof meta> = {
    render: (args) => {
        const locale = shallowRef<string>('auto')
        const value = shallowRef<InputDateProps['modelValue']>(DATE_START)
        return () => h('div', { class: 'grid max-w-full gap-3' }, [
            h(Tabs, {
                items: DATE_FORMATS, label: 'Date format', content: false, size: 'xs', modelValue: locale.value,
                'onUpdate:modelValue': next => { if (typeof next === 'string') locale.value = next },
            }),
            h(UIDate<UI.Icon.Name, false>, {
                ...args, range: false, defaultValue: undefined, locale: locale.value === 'auto' ? args.locale : locale.value, modelValue: value.value,
                'onUpdate:modelValue': date => { value.value = date },
            }),
            h('output', { class: 'text-sm text-muted' }, value.value?.toString()),
        ])
    },
}

/** Start with a date and let the field manage edits. */
export const DefaultValue: StoryObj<typeof meta> = {
    render: args => () => h(Field, { ...args, defaultValue: DATE_START }),
}

/** Edit both ends of the release window. */
export const Range: StoryObj<typeof meta> = {
    args: { range: true },
    render: args => () => h(Field, { ...args, defaultValue: { start: DATE_START, end: DATE_END } }),
}

/** Compare highlighted border colors. */
export const Color: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-3' }, FIELD_COLORS.map(color => h(Field, { ...args, color, highlight: true, 'aria-label': color }))),
}

/** Compare the same surface treatments as Field. */
export const Variant: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-3' }, FIELD_VARIANTS.map(variant => h(Field, { ...args, variant, 'aria-label': variant }))),
}

/** Compare the five control sizes. */
export const Size: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-3' }, UI_SIZES.map(size => h(Field, { ...args, size, icon: 'calendar', 'aria-label': size }))),
}

/** Play a calendar icon on focus. */
export const Icon: StoryObj<typeof meta> = { args: { icon: 'calendar' } }

/** Separate the two dates with an arrow. */
export const SeparatorIcon: StoryObj<typeof meta> = { args: { range: true, separatorIcon: 'arrow-right' } }

/** Identify the owner of a scheduled task. */
export const Avatar: StoryObj<typeof meta> = { args: { avatar: { alt: 'Mira Chen', color: 'primary' } } }

/** Prevent editing and keyboard focus. */
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true, icon: 'calendar' } }

/** Indicate a pending availability check. */
export const Loading: StoryObj<typeof meta> = { args: { loading: true } }

/** Mark Saturday and Sunday as unavailable. */
export const UnavailableDates: StoryObj<typeof meta> = {
    render: args => () => h(FieldForm, { label: 'Deployment', help: 'Weekdays only' }, () =>
        h(Field, { ...args, defaultValue: DATE_START.add({ days: 5 }), isDateUnavailable: date => isWeekend(date, 'en-US') })),
}

/** Limit editing to the release window. */
export const MinMax: StoryObj<typeof meta> = {
    render: args => () => h(FieldForm, { label: 'Release', help: 'December 14–18, 2026' }, () =>
        h(Field, { ...args, minValue: DATE_START, maxValue: DATE_END, defaultValue: DATE_START })),
}

/** Render form feedback and a calendar in its unavailable state. */
export const Error: StoryObj<typeof meta> = {
    render: args => () => h(FieldForm, { label: 'Release', required: true, error: 'Choose a release date.' }, () =>
        h(Field, { ...args, name: 'release', icon: { name: 'calendar', state: 'unavailable' } })),
}

/** Edit the same value from the field and the calendar. */
function renderPicker(args: Parameters<typeof Field>[0]): () => VNode {
    const value = shallowRef<InputDateProps<boolean>['modelValue']>()
    return () => h(Field, {
        ...args, modelValue: value.value,
        'onUpdate:modelValue': date => { value.value = date },
    }, {
        trailing: () => h(Popover, { arrow: true }, {
            default: () => h(Button, { variant: 'ghost', icon: 'calendar', size: 'xs', disabled: !!args.disabled || !!args.readonly, 'aria-label': 'Open calendar' }),
            content: ({ close }: { close: () => void }) => h(Calendar<boolean, false>, {
                class: 'p-3', range: args.range, locale: args.locale, color: args.color, modelValue: value.value,
                minValue: args.minValue, maxValue: args.maxValue, isDateUnavailable: args.isDateUnavailable,
                'onUpdate:modelValue': date => {
                    if (!date || ('start' in date && !date.end)) return
                    value.value = date
                    close()
                },
            }),
        }),
    })
}

/** Select a date or edit the individual segments. */
export const DatePicker: StoryObj<typeof meta> = { render: renderPicker }

/** Keep the calendar open until both endpoints are selected. */
export const DateRangePicker: StoryObj<typeof meta> = { args: { range: true }, render: renderPicker }

/** Keep surrounding text separate from the editable value. */
export const Affixes: StoryObj<typeof meta> = { args: { prefix: 'From', suffix: 'UTC' } }
