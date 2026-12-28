<script setup lang="ts" generic="T extends ToggleGroup.Item = ToggleGroup.Item">
    import { useFormField } from '@nuxt/ui/composables/useFormField'
    import { get } from '@nuxt/ui/utils'
    import { useFieldValue } from '../../../composables/useFormModel'
    import { resolveSelection } from '../../../composables/useSelection'
    import UIMenu from '../../navigation/menu/Menu.vue'
    import { TOGGLE_DEFAULTS } from '../toggle/Toggle.const'
    import recipe from './ToggleGroup.theme'
    import type { ToggleGroup } from './ToggleGroup.types'
    import type { Menu } from '../../navigation/menu/Menu.types'
    import type { Toggle } from '../toggle/Toggle.types'
    import type { ButtonProps } from '@nuxt/ui'
    import type { Slot } from 'vue'

    defineOptions({ inheritAttrs: false })
    const props = withDefaults(defineProps<Toggle.Base & {
        as?: string
        items?: T[]
        label?: string
        type?: 'single' | 'multiple'
        orientation?: 'horizontal' | 'vertical'
        loop?: boolean
        rovingFocus?: boolean
        attached?: boolean
        labelKey?: string
        valueKey?: string
        defaultValue?: ToggleGroup.Value
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
    }>(), { ...TOGGLE_DEFAULTS, as: 'div', size: 'md', orientation: 'horizontal', loop: true, rovingFocus: true, labelKey: 'label', valueKey: 'value' })
    const emit = defineEmits<{ change: [event: Event] }>()
    const model = defineModel<ToggleGroup.Value>()
    defineSlots<{
        leading?: Slot<{ item: T, index: number, pressed: boolean }>
        default?: Slot<{ item: T, index: number, pressed: boolean }>
        trailing?: Slot<{ item: T, index: number, pressed: boolean }>
    }>()

    const field = useFormField<ButtonProps>(props, { bind: false })
    const value = useFieldValue<ToggleGroup.Value>(() => field.name.value, model)
    const state = ref<{ initial?: ToggleGroup.Value, focus?: number }>({ initial: value.value === undefined ? props.defaultValue : undefined })

    const methods = {
        focus(event: FocusEvent) {
            field.emitFormFocus()
            if (!(event.target instanceof HTMLElement)) return
            const item = event.target.closest('[data-toggle-index]')
            if (item instanceof HTMLElement) state.value.focus = Number(item.dataset.toggleIndex)
        },
        select(item: T, key: string | number, event: Event) {
            item.onSelect?.(event)
            if (event.defaultPrevented) return
            const next = resolveSelection(value.value ?? state.value.initial, key, multiple.value, true, selected.value.includes(key))
            if (props.required && (next === undefined || Array.isArray(next) && !next.length)) return
            state.value.initial = undefined
            value.value = next
            emit('change', new CustomEvent('change', { detail: next }))
            field.emitFormChange()
            field.emitFormInput()
        },
        resolveItem(item: T, index: number): Menu.Item {
            const key: string | number = get(item, props.valueKey) ?? String(index)
            return {
                ...item, 'data-toggle-index': index, value: String(key), label: get(item, props.labelKey),
                color: item.color ?? field.color.value, variant: item.variant ?? props.variant,
                active: selected.value.includes(key),
                onSelect: event => methods.select(item, key, event),
            }
        },
    }
    const selected = computed<(string | number)[]>(() => {
        const current = value.value ?? state.value.initial
        if (Array.isArray(current)) return current
        return current === undefined ? [] : [current]
    })
    const multiple = computed<boolean>(() => props.type ? props.type === 'multiple' : Array.isArray(value.value ?? props.defaultValue))
    const controls = computed<Menu.Item[]>(() => {
        const entries = props.items?.map(methods.resolveItem) ?? []
        if (!props.rovingFocus) return entries
        const current = state.value.focus === undefined ? undefined : entries[state.value.focus]
        const focus = current && !current.disabled ? current : entries.find(item => item.active && !item.disabled) ?? entries.find(item => !item.disabled)
        for (const item of entries) item.tabIndex = item === focus ? 0 : -1
        return entries
    })
    const ui = computed<ReturnType<typeof recipe>>(() => recipe({ attached: props.attached }))
</script>

<template>
    <UIMenu
        :id="field.id.value" :as="as" role="group" :aria-label="label ?? $attrs['aria-label']"
        :aria-labelledby="label || $attrs['aria-label'] ? undefined : field.labelId.value"
        v-bind="{ ...field.ariaAttrs.value, ...$attrs }"
        :items="controls" :orientation="orientation" :size="field.size.value" :disabled="field.disabled.value"
        :multiple="multiple" :loop="loop" :roving-focus="rovingFocus"
        :color="activeColor" :variant="activeVariant"
        :theme="{ root: ui.root({ class: theme?.root }), item: theme?.item }"
        @focusin="methods.focus" @focusout="field.emitFormBlur"
    >
        <template v-if="$slots.leading" #item-leading="{ index, active }"><slot name="leading" :item="items![index]!" :index="index" :pressed="active" /></template>
        <template v-if="$slots.default" #item-label="{ index, active }"><slot :item="items![index]!" :index="index" :pressed="active" /></template>
        <template v-if="$slots.trailing" #item-trailing="{ index, active }"><slot name="trailing" :item="items![index]!" :index="index" :pressed="active" /></template>
    </UIMenu>
    <template v-if="field.name.value && !field.disabled.value">
        <input v-for="key in selected" :key="key" type="hidden" :name="field.name.value" :value="key">
    </template>
</template>
