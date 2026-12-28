import { Time } from '@internationalized/date'
import { h, shallowRef } from 'vue'
import { FIELD_COLORS, FIELD_VARIANTS } from '../../../storybook/const'
import { UI_SIZES } from '../../../ui.const'
import Tabs from '../../navigation/tabs/Tabs.vue'
import FieldForm from '../field-form/FieldForm.vue'
import { TIME_CYCLES, TIME_END, TIME_START } from './Time.const'
import UITime from './Time.vue'
import type { InputTimeProps } from '@nuxt/ui'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const Field = UITime<UI.Icon.Name, boolean>
const meta = {
    title: 'Form/Time',
    component: Field,
    args: { size: 'md', color: 'primary', variant: 'outline', 'aria-label': 'Release time' },
    argTypes: {
        hourCycle: { control: 'inline-radio', options: [12, 24] },
        granularity: { control: 'inline-radio', options: ['hour', 'minute', 'second'] },
        locale: { control: 'select', options: ['en-US', 'ru-RU', 'fr-FR'] },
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

/** Edit a time or a range using localized keyboard segments. */
export default meta

/** Focus a segment and use the arrow keys to change its value. */
export const Default: StoryObj<typeof meta> = {}

/** Keep the selected time in the parent and display its ISO representation. */
export const Controlled: StoryObj<typeof meta> = {
    render: (args) => {
        const value = shallowRef<InputTimeProps['modelValue']>(TIME_START)
        return () => h('div', { class: 'grid gap-2' }, [
            h(UITime<UI.Icon.Name, false>, {
                ...args, range: false, defaultValue: undefined, modelValue: value.value,
                'onUpdate:modelValue': time => { value.value = time },
            }),
            h('output', { class: 'text-sm text-muted' }, value.value?.toString()),
        ])
    },
}

/** Switch the display format without changing the time. Edit a segment and switch again. */
export const HourCycle: StoryObj<typeof meta> = {
    render: (args) => {
        const cycle = shallowRef<string>('auto')
        const value = shallowRef<InputTimeProps['modelValue']>(TIME_START)
        return () => h('div', { class: 'grid max-w-full gap-3' }, [
            h(Tabs, {
                items: TIME_CYCLES, label: 'Hour cycle', content: false, size: 'xs', modelValue: cycle.value,
                'onUpdate:modelValue': next => { if (typeof next === 'string') cycle.value = next },
            }),
            h(UITime<UI.Icon.Name, false>, {
                ...args, range: false, defaultValue: undefined, hourCycle: cycle.value === 'auto' ? args.hourCycle : Number(cycle.value) as 12 | 24, modelValue: value.value,
                'onUpdate:modelValue': time => { value.value = time },
            }),
            h('output', { class: 'text-sm text-muted' }, value.value?.toString()),
        ])
    },
}

/** Start with a time and let the field manage edits. */
export const DefaultValue: StoryObj<typeof meta> = {
    render: args => () => h(Field, { ...args, defaultValue: TIME_START }),
}

/** Edit both ends of the release window. */
export const Range: StoryObj<typeof meta> = {
    args: { range: true },
    render: args => () => h(Field, { ...args, defaultValue: { start: TIME_START, end: TIME_END } }),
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
    render: args => () => h('div', { class: 'grid gap-3' }, UI_SIZES.map(size => h(Field, { ...args, size, icon: 'clock', 'aria-label': size }))),
}

/** Play a clock icon on focus. */
export const Icon: StoryObj<typeof meta> = { args: { icon: 'clock' } }

/** Separate the two times with an arrow. */
export const SeparatorIcon: StoryObj<typeof meta> = { args: { range: true, separatorIcon: 'arrow-right' } }

/** Identify the owner of a scheduled task. */
export const Avatar: StoryObj<typeof meta> = { args: { avatar: { alt: 'Mira Chen', color: 'primary' } } }

/** Prevent editing and keyboard focus. */
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true, icon: 'clock' } }

/** Indicate a pending availability check. */
export const Loading: StoryObj<typeof meta> = { args: { loading: true } }

/** Include seconds in the editable segments. */
export const Seconds: StoryObj<typeof meta> = {
    args: { granularity: 'second' },
    render: args => () => h(Field, { ...args, defaultValue: new Time(14, 30, 45) }),
}

/** Use the arrow keys on minutes to step through quarter hours. */
export const Step: StoryObj<typeof meta> = {
    args: { step: { minute: 15 }, stepSnapping: true },
    render: args => () => h(Field, { ...args, defaultValue: TIME_START }),
}

/** Keep the time available to keyboard users without allowing edits. */
export const Readonly: StoryObj<typeof meta> = { args: { readonly: true }, render: args => () => h(Field, { ...args, defaultValue: TIME_START }) }

/** Show a required field with a label and help text. */
export const WithinFieldForm: StoryObj<typeof meta> = {
    render: args => () => h(FieldForm, { label: 'Release time', name: 'release', help: 'Specify the time', required: true }, () =>
        h(Field, { ...args, icon: 'clock', defaultValue: TIME_START })),
}

/** Restrict the schedule to working hours. */
export const MinMax: StoryObj<typeof meta> = {
    render: args => () => h(FieldForm, { label: 'Support hours', help: '09:00 – 18:00' }, () =>
        h(Field, { ...args, minValue: new Time(9), maxValue: new Time(18), defaultValue: TIME_START })),
}

/** Mark the lunch break as unavailable. */
export const Unavailable: StoryObj<typeof meta> = {
    render: args => () => h(FieldForm, { label: 'Appointment', help: 'Unavailable from noon until 13:00' }, () =>
        h(Field, { ...args, range: true, defaultValue: { start: new Time(12, 30), end: TIME_START }, isTimeUnavailable: time => 'hour' in time && time.hour === 12 })),
}

/** Display validation feedback alongside the field. */
export const Error: StoryObj<typeof meta> = {
    render: args => () => h(FieldForm, { label: 'Release time', required: true, error: 'Choose a release time.' }, () =>
        h(Field, { ...args, name: 'release', icon: 'clock' })),
}

/** Keep surrounding text separate from the editable value. */
export const Affixes: StoryObj<typeof meta> = { args: { prefix: 'At', suffix: 'UTC' } }
