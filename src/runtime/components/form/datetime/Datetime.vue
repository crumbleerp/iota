<script setup lang="ts" generic="Name extends UI.Icon.Name = UI.Icon.Name">
    import { toCalendarDate, toCalendarDateTime, toTime, type CalendarDateTime } from '@internationalized/date'
    import { useFormField } from '@nuxt/ui/composables/useFormField'
    import { useFieldValue } from '../../../composables/useFormModel'
    import UIDate from '../date/Date.vue'
    import UIFieldGroup from '../field-group/FieldGroup.vue'
    import UITime from '../time/Time.vue'
    import recipe from './Datetime.theme'
    import type { Control } from '../../internal/control-content/ControlContent.types'
    import type { InputDateProps, InputTimeProps } from '@nuxt/ui'

    const props = defineProps<Control.Accessories & Control.Affixes & Control.Icons<Name> & {
        id?: string
        name?: string
        label?: string
        locale?: string
        defaultValue?: CalendarDateTime
        orientation?: 'horizontal' | 'vertical'
        size?: InputDateProps['size']
        variant?: InputDateProps['variant']
        color?: InputDateProps['color']
        highlight?: boolean
        required?: boolean
        disabled?: boolean
        readonly?: boolean
        loading?: boolean
        autofocus?: boolean
        hourCycle?: InputTimeProps['hourCycle']
        granularity?: InputTimeProps['granularity']
        step?: InputTimeProps['step']
        stepSnapping?: boolean
        date?: Pick<InputDateProps, 'minValue' | 'maxValue' | 'isDateUnavailable' | 'placeholder'> & Control.Icons<Name>
        time?: Pick<InputTimeProps, 'minValue' | 'maxValue' | 'placeholder'> & Control.Icons<Name>
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
    }>()
    const emit = defineEmits<{
        change: [value: CalendarDateTime | undefined]
        focus: [event: FocusEvent]
        blur: [event: FocusEvent]
    }>()
    const local = defineModel<CalendarDateTime>()
    const model = useFieldValue(() => props.name, local)
    defineSlots<{
        leading?(): unknown
        trailing?(): unknown
        picker?(scope: { value: InputDateProps['modelValue'], select: (value: InputDateProps['modelValue']) => void }): unknown
    }>()

    const form = useFormField<InputDateProps>(props)
    const uid = useId()
    const initial = model.value ?? props.defaultValue
    const day = shallowRef<InputDateProps['modelValue']>(initial && toCalendarDate(initial))
    const clock = shallowRef<InputTimeProps['modelValue']>(initial && toTime(initial))
    const ui = recipe()

    const methods = {
        selectDate(value: InputDateProps['modelValue']) {
            day.value = value
            methods.commit()
        },
        selectTime(value: InputTimeProps['modelValue']) {
            clock.value = value
            methods.commit()
        },
        commit() {
            model.value = combined.value
            emit('change', combined.value)
            form.emitFormChange()
            form.emitFormInput()
        },
        focus(event: FocusEvent) {
            if (event.currentTarget instanceof HTMLElement && event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return
            if (event.type === 'focusin') {
                form.emitFormFocus()
                emit('focus', event)
                return
            }
            form.emitFormBlur()
            emit('blur', event)
        },
    }
    const combined = computed<CalendarDateTime | undefined>(() => day.value && clock.value ? toCalendarDateTime(day.value, clock.value) : undefined)
    const shared = computed<Pick<InputDateProps, 'disabled' | 'color' | 'highlight' | 'variant' | 'required' | 'readonly' | 'locale'>>(() => ({
        ...form.ariaAttrs.value,
        disabled: form.disabled.value,
        color: form.color.value,
        highlight: form.highlight.value,
        variant: props.variant,
        required: props.required,
        readonly: props.readonly,
        locale: props.locale,
    }))

    // Keep an unfinished edit when the parent echoes an empty model.
    watch(model, value => {
        if (!value && (!day.value || !clock.value)) return
        day.value = value && toCalendarDate(value)
        clock.value = value && toTime(value)
    })
</script>

<template>
    <UIFieldGroup
        :label="label ?? 'Date and time'" :size="form.size.value" :orientation="orientation"
        :class="ui.root({ class: theme?.root })" @focusin="methods.focus" @focusout="methods.focus"
    >
        <UIDate :prefix="prefix"
                v-bind="{ ...shared, ...date }" :id="form.id.value ?? uid" :class="ui.date({ class: theme?.date })"
                :icon="date?.icon ?? icon" :leading-icon="date?.leadingIcon ?? leadingIcon" :avatar="avatar" :chip="chip" :autofocus="autofocus"
                :aria-label="label ? label + ' / Date' : 'Date'" :model-value="day" @update:model-value="methods.selectDate"
        >
            <template v-if="$slots.leading" #leading><slot name="leading" /></template>
            <template v-if="$slots.picker" #trailing><slot name="picker" :value="day" :select="methods.selectDate" /></template>
        </UIDate>
        <UITime :suffix="suffix"
                v-bind="{ ...shared, ...time }" :id="uid + '-time'" :class="ui.time({ class: theme?.time })"
                :trailing-icon="time?.trailingIcon ?? trailingIcon" :loading-icon="time?.loadingIcon ?? loadingIcon" :loading="loading" :badge="badge" :kbds="kbds"
                :granularity="granularity" :step="step" :step-snapping="stepSnapping" :hour-cycle="hourCycle"
                :aria-label="label ? label + ' / Time' : 'Time'" :model-value="clock" @update:model-value="methods.selectTime"
        >
            <template v-if="$slots.trailing" #trailing><slot name="trailing" /></template>
            <input v-if="form.name.value" type="hidden" :name="form.name.value" :disabled="form.disabled.value" :value="combined?.toString()" />
        </UITime>
    </UIFieldGroup>
</template>
