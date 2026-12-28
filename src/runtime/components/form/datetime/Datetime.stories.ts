import { isWeekend, toCalendarDate, type CalendarDateTime } from '@internationalized/date'
import { h, shallowRef } from 'vue'
import { FIELD_COLORS, FIELD_VARIANTS } from '../../../storybook/const'
import { UI_ORIENTATIONS, UI_SIZES } from '../../../ui.const'
import Button from '../../element/button/Button.vue'
import Popover from '../../overlay/popover/Popover.vue'
import Calendar from '../calendar/Calendar.vue'
import FieldForm from '../field-form/FieldForm.vue'
import { DATETIME_END, DATETIME_START } from './Datetime.const'
import UIDatetime from './Datetime.vue'
import type { DateValue } from '@internationalized/date'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const Datetime = UIDatetime<UI.Icon.Name>
const meta = {
    title: 'Form/Datetime',
    component: Datetime,
    args: { label: 'Release', size: 'md', color: 'primary', variant: 'outline', orientation: 'horizontal' },
    argTypes: {
        size: { control: 'inline-radio', options: UI_SIZES },
        color: { control: 'select', options: FIELD_COLORS },
        variant: { control: 'select', options: FIELD_VARIANTS },
        orientation: { control: 'inline-radio', options: UI_ORIENTATIONS },
        locale: { control: 'select', options: ['ru-RU', 'en-US', 'fr-FR'] },
        hourCycle: { control: 'inline-radio', options: [12, 24] },
        granularity: { control: 'inline-radio', options: ['hour', 'minute', 'second'] },
        disabled: { control: 'boolean' },
        readonly: { control: 'boolean' },
        loading: { control: 'boolean' },
    },
} satisfies Meta<typeof Datetime>

/** Combine a local date and time in one field. */
export default meta

/** Enter either part first. The value is complete once both are filled. */
export const Default: StoryObj<typeof meta> = {}

/** Edit either part and inspect the resulting local timestamp. */
export const Controlled: StoryObj<typeof meta> = {
    render: args => {
        const value = shallowRef<CalendarDateTime | undefined>(DATETIME_START)
        return () => h('div', { class: 'grid gap-3' }, [
            h(Datetime, { ...args, modelValue: value.value, 'onUpdate:modelValue': next => { value.value = next } }),
            h('output', { class: 'font-mono text-sm' }, value.value?.toString() ?? 'Incomplete'),
            h(Button, { label: 'Reset', size: 'sm', variant: 'outline', onClick: () => { value.value = DATETIME_START } }),
        ])
    },
}

/** Select a day in the calendar without changing the time. */
export const DatePicker: StoryObj<typeof meta> = {
    render: args => () => h(Datetime, { ...args, defaultValue: DATETIME_START }, {
        picker: ({ value, select }: { value?: DateValue, select: (date: DateValue) => void }) => h(Popover, { arrow: true }, {
            default: () => h(Button, { variant: 'ghost', size: 'xs', icon: 'calendar', disabled: !!args.disabled || !!args.readonly, 'aria-label': 'Choose date' }),
            content: ({ close }: { close: () => void }) => h(Calendar<false, false>, {
                class: 'p-3', modelValue: value, locale: args.locale, color: args.color,
                'onUpdate:modelValue': day => { if (day) { select(day); close() } },
            }),
        }),
    }),
}

/** Schedule a window with separate start and end dates. */
export const Range: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-3' }, [
        h(FieldForm, { label: 'Start' }, () => h(Datetime, { ...args, label: 'Start', defaultValue: DATETIME_START })),
        h(FieldForm, { label: 'End' }, () => h(Datetime, { ...args, label: 'End', defaultValue: DATETIME_END })),
    ]),
}

/** Stack date and time in narrow layouts. */
export const Vertical: StoryObj<typeof meta> = { args: { orientation: 'vertical', icon: 'calendar', time: { icon: 'clock' } } }

/** Compare the same afternoon in two hour cycles. */
export const HourCycle: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-3' }, ([12, 24] as const).map(hourCycle =>
        h(Datetime, { ...args, defaultValue: DATETIME_START, hourCycle, label: String(hourCycle) }))),
}

/** Use the Russian date format with seconds. */
export const Seconds: StoryObj<typeof meta> = { args: { locale: 'ru-RU', granularity: 'second', hourCycle: 24 } }

/** Adjust minutes in quarter-hour steps. */
export const Step: StoryObj<typeof meta> = { args: { step: { minute: 15 }, stepSnapping: true } }

/** Compare the shared field sizes. */
export const Size: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-3' }, UI_SIZES.map(size => h(Datetime, { ...args, size, label: size, defaultValue: DATETIME_START }))),
}

/** Compare highlighted borders on both editors. */
export const Color: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-3' }, FIELD_COLORS.map(color => h(Datetime, { ...args, color, label: color, highlight: true }))),
}

/** Compare the shared field surfaces. */
export const Variant: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-3' }, FIELD_VARIANTS.map(variant => h(Datetime, { ...args, variant, label: variant }))),
}

/** Animate each editor's icon on focus. */
export const Icon: StoryObj<typeof meta> = { args: { icon: 'calendar', time: { icon: 'clock' } } }

/** Identify the person who owns the release. */
export const Avatar: StoryObj<typeof meta> = { args: { avatar: { alt: 'Mira Chen', color: 'primary' } } }

/** Prevent editing during maintenance. */
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true } }

/** Show a pending availability check. */
export const Loading: StoryObj<typeof meta> = { args: { loading: true } }

/** Limit date edits to the release window. */
export const MinMax: StoryObj<typeof meta> = {
    render: args => () => h(Datetime, { ...args, defaultValue: DATETIME_START, date: { minValue: toCalendarDate(DATETIME_START), maxValue: toCalendarDate(DATETIME_END) } }),
}

/** Flag weekends as unavailable. */
export const UnavailableDates: StoryObj<typeof meta> = {
    render: args => () => h(Datetime, { ...args, defaultValue: DATETIME_START.add({ days: 5 }), date: { isDateUnavailable: day => isWeekend(day, 'en-US') } }),
}

/** Associate one label and help message with the combined field. */
export const WithinFieldForm: StoryObj<typeof meta> = {
    render: args => () => h('form', [h(FieldForm, { name: 'release', label: 'Release', required: true, help: 'Use local time.' },
        () => h(Datetime, { ...args, required: true, defaultValue: DATETIME_START }))]),
}

/** Display a shared validation error. */
export const Error: StoryObj<typeof meta> = {
    render: args => () => h(FieldForm, { label: 'Release', error: 'Enter both date and time.' }, () => h(Datetime, args)),
}

/** Keep surrounding text separate from the editable value. */
export const Affixes: StoryObj<typeof meta> = { args: { prefix: 'From', suffix: 'UTC' } }
