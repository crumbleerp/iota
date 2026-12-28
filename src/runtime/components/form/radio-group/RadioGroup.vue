<script setup lang="ts">
    import { useFormField } from '@nuxt/ui/composables/useFormField'
    import { get } from '@nuxt/ui/utils'
    import { useFieldValue } from '../../../composables/useFormModel'
    import UITitle from '../../element/title/Title.vue'
    import UIRadio from '../radio/Radio.vue'
    import recipe from './RadioGroup.theme'
    import type { Radio } from '../radio/Radio.types'
    import type { Slot } from 'vue'

    const props = withDefaults(defineProps<Radio.Props & {
        items?: (Radio.Value | Radio.Item)[]
        legend?: string
        labelKey?: string
        descriptionKey?: string
        valueKey?: string
        variant?: 'list' | 'card' | 'table'
        orientation?: 'horizontal' | 'vertical'
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
    }>(), { defaultValue: undefined, orientation: 'vertical', variant: 'list', labelKey: 'label', valueKey: 'value', descriptionKey: 'description' })
    const emit = defineEmits<{ change: [event: Event] }>()
    const model = defineModel<Radio.Value | undefined>({ default: undefined })
    defineSlots<{
        legend?: Slot
        label?: Slot<{ item: Radio.Item | Radio.Value, index: number, checked: boolean }>
        description?: Slot<{ item: Radio.Item | Radio.Value, index: number, checked: boolean }>
    }>()

    const field = useFormField<Radio.Props>(props, { bind: false })
    const selection = useFieldValue<Radio.Value | undefined>(() => field.name.value, model)
    const generated = useId()
    const id = computed<string>(() => props.id ?? generated)
    const state = ref<{ initial?: Radio.Value }>({ initial: selection.value === undefined ? props.defaultValue : undefined })
    const methods = {
        resolveItem(item: Radio.Item | Radio.Value): Radio.Item & { item: Radio.Item | Radio.Value } {
            if (typeof item !== 'object') return { item, label: String(item), value: item }
            const value = get(item, props.valueKey) ?? get(item, props.labelKey)
            return {
                item, value, label: String(get(item, props.labelKey) ?? value),
                description: get(item, props.descriptionKey), disabled: item.disabled, icon: item.icon,
            }
        },
        select(event: Event) {
            state.value.initial = undefined
            emit('change', event)
            field.emitFormChange()
            field.emitFormInput()
        },
    }
    const ui = computed<ReturnType<typeof recipe>>(() => recipe({ variant: props.variant, orientation: props.orientation }))
</script>

<template>
    <fieldset
        v-bind="field.ariaAttrs.value" :id="id" :class="ui.root({ class: theme?.root })" :disabled="field.disabled.value"
        @focusin="field.emitFormFocus" @focusout="field.emitFormBlur"
    >
        <legend v-if="legend || $slots.legend" :class="ui.legend({ class: theme?.legend })">
            <slot name="legend"><UITitle inline size="inherit" :title="legend" /></slot>
        </legend>
        <div :class="ui.list({ class: theme?.list })">
            <UIRadio
                v-for="(option, index) in items?.map(methods.resolveItem)" :key="typeof option.value + ':' + option.value"
                :class="ui.item({ class: theme?.item })" :name="field.name.value ?? id" :value="option.value"
                :label="option.label" :description="option.description" :icon="option.icon ?? icon"
                :color="field.color.value" :size="field.size.value" :variant="variant === 'table' ? 'card' : variant"
                :indicator="indicator" :required="required" :disabled="field.disabled.value || option.disabled"
                :model-value="selection ?? state.initial" @update:model-value="selection = $event" @change="methods.select"
            >
                <template v-if="$slots.label" #label="{ checked }"><slot name="label" :item="option.item" :index="index" :checked="checked" /></template>
                <template v-if="$slots.description" #description="{ checked }"><slot name="description" :item="option.item" :index="index" :checked="checked" /></template>
            </UIRadio>
        </div>
    </fieldset>
</template>
