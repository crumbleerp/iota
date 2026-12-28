import { CalendarDate, getLocalTimeZone, HebrewCalendar, isWeekend, today, type DateValue } from '@internationalized/date'
import { h, shallowRef } from 'vue'
import { UI_COLORS, UI_SIZES } from '../../../ui.const'
import Button from '../../element/button/Button.vue'
import Chip from '../../element/chip/Chip.vue'
import Tabs from '../../navigation/tabs/Tabs.vue'
import Popover from '../../overlay/popover/Popover.vue'
import { CALENDAR_PRESETS, CALENDAR_START, CALENDAR_VARIANTS } from './Calendar.const'
import UICalendar from './Calendar.vue'
import type { CalendarProps, CalendarSlots } from '@nuxt/ui'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const Calendar = UICalendar<boolean, boolean>
const meta = {
    title: 'Form/Calendar',
    component: Calendar,
    args: { color: 'primary', variant: 'solid', size: 'md', type: 'date' },
    argTypes: {
        color: { control: 'select', options: UI_COLORS },
        size: { control: 'inline-radio', options: UI_SIZES },
        variant: { control: 'inline-radio', options: CALENDAR_VARIANTS },
        type: { control: 'inline-radio', options: ['date', 'month', 'year'] },
        numberOfMonths: { control: { type: 'range', min: 1, max: 3 } },
        disabled: { control: 'boolean' },
        fixedWeeks: { control: 'boolean' },
        weekNumbers: { control: 'boolean' },
        locale: { control: 'select', options: ['en-US', 'en-GB', 'ru-RU', 'fr-FR', 'fa-IR'] },
        yearControls: { control: 'boolean' },
        monthControls: { control: 'boolean' },
        viewControl: { control: 'boolean' },
    },
} satisfies Meta<typeof Calendar>

/** Explore date, month and year selection with a localized calendar. */
export default meta

/** Select a day or use the heading to browse months and years. */
export const Default: StoryObj<typeof meta> = {}

/** Synchronize the selected day with a parent model. */
export const Controlled: StoryObj<typeof meta> = {
    render: (args) => {
        const value = shallowRef<CalendarProps['modelValue']>(CALENDAR_START)
        return () => h('div', { class: 'grid gap-3' }, [
            h(UICalendar<false, false>, {
                ...args, range: false, multiple: false, defaultValue: undefined, modelValue: value.value,
                'onUpdate:modelValue': date => { value.value = date },
            }),
            h('output', { class: 'text-center text-sm text-muted' }, value.value?.toString()),
        ])
    },
}

/** Change the locale without replacing the selected date or overriding the first weekday. */
export const Locale: StoryObj<typeof meta> = {
    render: args => {
        const locale = shallowRef('auto')
        return () => h('div', { class: 'grid justify-items-center gap-4' }, [
            h(Tabs, {
                items: ['Auto', 'en-US', 'ru-RU', 'fr-FR'].map(label => ({ label, value: label === 'Auto' ? 'auto' : label })),
                label: 'Calendar locale', content: false, size: 'xs', modelValue: locale.value,
                'onUpdate:modelValue': next => { if (typeof next === 'string') locale.value = next },
            }),
            h(Calendar, { ...args, locale: locale.value === 'auto' ? args.locale : locale.value, defaultValue: CALENDAR_START }),
        ])
    },
}

/** Start with an uncontrolled selection. */
export const DefaultValue: StoryObj<typeof meta> = {
    render: args => () => h(Calendar, { ...args, defaultValue: CALENDAR_START }),
}

/** Choose a month without drilling down to days. */
export const Month: StoryObj<typeof meta> = { args: { type: 'month' } }

/** Choose a year directly. */
export const Year: StoryObj<typeof meta> = { args: { type: 'year' } }

/** Toggle individual days independently. */
export const Multiple: StoryObj<typeof meta> = {
    render: args => () => h(Calendar, { ...args, multiple: true, defaultValue: [CALENDAR_START, CALENDAR_START.add({ days: 3 })] }),
}

/** Select two endpoints and preview the interval on hover. */
export const Range: StoryObj<typeof meta> = {
    args: { range: true },
    render: args => () => h(Calendar, { ...args, defaultValue: { start: CALENDAR_START, end: CALENDAR_START.add({ days: 5 }) } }),
}

/** Select a period with month precision. */
export const MonthRange: StoryObj<typeof meta> = { args: { range: true, type: 'month' } }

/** Select a period with year precision. */
export const YearRange: StoryObj<typeof meta> = { args: { range: true, type: 'year' } }

/** Display adjacent months together. */
export const NumberOfMonths: StoryObj<typeof meta> = { args: { numberOfMonths: 2, range: true } }

/** Hide the month navigation buttons. */
export const MonthControls: StoryObj<typeof meta> = { args: { monthControls: false } }

/** Customize both month controls. */
export const MonthButtons: StoryObj<typeof meta> = {
    args: { prevMonthIcon: 'arrow-left', nextMonthIcon: 'arrow-right', prevMonth: { variant: 'soft' }, nextMonth: { variant: 'soft' } },
}

/** Hide the year navigation buttons. */
export const YearControls: StoryObj<typeof meta> = { args: { yearControls: false } }

/** Customize both year controls. */
export const YearButtons: StoryObj<typeof meta> = { args: { prevYear: { color: 'primary' }, nextYear: { color: 'primary' } } }

/** Keep the calendar in the day view. */
export const ViewControl: StoryObj<typeof meta> = { args: { viewControl: false } }

/** Style the interactive month and year heading. */
export const HeadingButton: StoryObj<typeof meta> = { args: { viewControl: { variant: 'soft', color: 'primary' } } }

/** Show twenty years on each page. */
export const YearsPerPage: StoryObj<typeof meta> = { args: { type: 'year', yearsPerPage: 20 } }

/** Let the number of visible weeks vary with the month. */
export const FixedWeeks: StoryObj<typeof meta> = { args: { fixedWeeks: false } }

/** Start on Monday and display the week number. */
export const WeekNumbers: StoryObj<typeof meta> = { args: { weekStartsOn: 1, weekNumbers: true } }

/** Adjust the selection color in Controls. */
export const Color: StoryObj<typeof meta> = { ...DefaultValue, args: { color: 'success' } }

/** Compare selection variants in Controls. */
export const Variant: StoryObj<typeof meta> = { ...DefaultValue, args: { variant: 'soft' } }

/** Change grid density with the size control. */
export const Size: StoryObj<typeof meta> = { args: { size: 'lg' } }

/** Disable the grid and its navigation. */
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true, viewControl: false } }

/** Mark release days with the shared Chip. */
export const ChipEvents: StoryObj<typeof meta> = {
    render: args => () => h(Calendar, { ...args, defaultPlaceholder: CALENDAR_START }, {
        day: ({ day }) => [day.month === CALENDAR_START.month && [4, 14, 22].includes(day.day)
            ? h(Chip, { size: 'xs', color: 'success', inset: true }, () => h('span', { 'aria-label': 'Release' }, day.day))
            : h('span', day.day)],
    } satisfies CalendarSlots),
}

/** Prevent selection on weekends. */
export const DisabledDates: StoryObj<typeof meta> = {
    render: args => () => h(Calendar, { ...args, isDateDisabled: date => isWeekend(date, 'en-US') }),
}

/** Strike out weekends while keeping them discoverable. */
export const UnavailableDates: StoryObj<typeof meta> = {
    render: args => () => h(Calendar, { ...args, isDateUnavailable: date => isWeekend(date, 'en-US') }),
}

/** Restrict selection to a two-week release window. */
export const MinMax: StoryObj<typeof meta> = {
    render: args => () => h(Calendar, { ...args, defaultPlaceholder: CALENDAR_START, minValue: CALENDAR_START, maxValue: CALENDAR_START.add({ days: 13 }) }),
}

/** Render a date in the Hebrew calendar. */
export const OtherCalendarSystems: StoryObj<typeof meta> = {
    render: args => () => h(Calendar, { ...args, defaultValue: new CalendarDate(new HebrewCalendar(), 5787, 1, 1) }),
}

/** Control the visible month without changing the selected day. */
export const ExternalControls: StoryObj<typeof meta> = {
    render: (args) => {
        const page = shallowRef<DateValue>(CALENDAR_START)
        return () => h('div', { class: 'grid gap-3' }, [
            h(Calendar, { ...args, placeholder: page.value, monthControls: false, yearControls: false, 'onUpdate:placeholder': date => { if (date) page.value = date } }),
            h('div', { class: 'flex justify-between' }, [
                h(Button, { label: 'Previous', size: 'sm', variant: 'outline', onClick: () => { page.value = page.value.subtract({ months: 1 }) } }),
                h(Button, { label: 'Next', size: 'sm', variant: 'outline', onClick: () => { page.value = page.value.add({ months: 1 }) } }),
            ]),
        ])
    },
}

/** Open on the current local day. */
export const Today: StoryObj<typeof meta> = {
    render: args => () => h(Calendar, { ...args, defaultValue: today(getLocalTimeZone()) }),
}

/** Close the popover when a day is selected. */
export const DatePicker: StoryObj<typeof meta> = {
    render: (args) => {
        const value = shallowRef<CalendarProps['modelValue']>()
        return () => h(Popover, { arrow: true }, {
            default: () => h(Button, { variant: 'outline', icon: 'calendar', label: value.value?.toString() ?? 'Select date' }),
            content: ({ close }: { close: () => void }) => h(UICalendar<false, false>, {
                ...args, range: false, multiple: false, defaultValue: undefined, class: 'p-3', modelValue: value.value,
                'onUpdate:modelValue': date => { value.value = date; close() },
            }),
        })
    },
}

/** Choose a custom interval or a preset ending today. */
export const DateRangePicker: StoryObj<typeof meta> = {
    render: (args) => {
        const end = today(getLocalTimeZone())
        const value = shallowRef<CalendarProps<true>['modelValue']>({ start: end.subtract({ days: 6 }), end })
        return () => h(Popover, { arrow: true }, {
            default: () => h(Button, { variant: 'outline', icon: 'calendar', label: value.value?.end ? `${value.value.start} – ${value.value.end}` : 'Select dates' }),
            content: ({ close }: { close: () => void }) => h('div', { class: 'flex flex-col gap-3 p-3 sm:flex-row' }, [
                h('div', { class: 'flex flex-wrap gap-1 sm:flex-col' }, CALENDAR_PRESETS.map(item => h(Button, {
                    label: item.label, size: 'xs', variant: 'ghost',
                    onClick: () => {
                        const start = item.days ? end.subtract({ days: item.days - 1 }) : end.subtract({ months: item.months })
                        value.value = { start, end }
                        close()
                    },
                }))),
                h(UICalendar<true, false>, {
                    ...args, range: true, multiple: false, defaultValue: undefined, modelValue: value.value,
                    'onUpdate:modelValue': range => {
                        value.value = range
                        if (range?.end) close()
                    },
                }),
            ]),
        })
    },
}
