<script setup lang="ts" generic="T extends 'text' | 'number' = 'text'">
    import { useFormField } from '@nuxt/ui/composables/useFormField'
    import { useLocale } from '@nuxt/ui/composables/useLocale'
    import { PinInputInput, PinInputRoot } from 'reka-ui'
    import { useFormModel } from '../../../composables/useFormModel'
    import UISeparator from '../../element/separator/Separator.vue'
    import FieldAffix from '../../internal/field-surface/FieldAffix.vue'
    import UIField from '../field/Field.vue'
    import { PINCODE_LENGTH } from './Pincode.const'
    import recipe from './Pincode.theme'
    import type { Control } from '../../internal/control-content/ControlContent.types'
    import type { PinInputProps, PinInputSlots } from '@nuxt/ui'
    import type { ComponentPublicInstance } from 'vue'

    const props = defineProps<Control.Affixes & {
        id?: string
        name?: string
        type?: T
        length?: number | string
        size?: PinInputProps<T>['size']
        color?: PinInputProps<T>['color']
        variant?: PinInputProps<T>['variant']
        highlight?: boolean
        fixed?: boolean
        separator?: number | number[]
        autofocus?: boolean
        autofocusDelay?: number
        loading?: boolean
        disabled?: boolean
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
    } & /* @vue-ignore */ Omit<PinInputProps<T>, 'ui'> & /* @vue-ignore */ {
        'onUpdate:modelValue'?: (value: NonNullable<PinInputProps<T>['modelValue']>) => void
    }>()

    const emit = defineEmits<{
        complete: [value: NonNullable<PinInputProps<T>['modelValue']>]
        change: [event: Event]
        focus: [event: FocusEvent]
        blur: [event: FocusEvent]
    }>()
    defineSlots<PinInputSlots>()

    const form = useFormField<PinInputProps<T>>(props)
    const binding = useFormModel<PinInputProps<T>['modelValue']>(() => form.name.value)
    const { t } = useLocale()
    const inputsRef = useTemplateRef<ComponentPublicInstance[]>('inputs')
    const count = computed<number>(() => Number(props.length ?? PINCODE_LENGTH))
    const disabled = computed<boolean>(() => !!(props.loading || form.disabled.value))
    const ui = computed<ReturnType<typeof recipe>>(() => recipe({ size: form.size.value }))
    let timer: ReturnType<typeof setTimeout> | undefined

    const methods = {
        separate(position: number) {
            if (!props.separator || position >= count.value) return
            if (Array.isArray(props.separator)) return props.separator.includes(position)
            return position % props.separator === 0
        },
        complete(value: NonNullable<PinInputProps<T>['modelValue']>) {
            emit('complete', value)
            emit('change', new Event('change'))
            form.emitFormChange()
        },
        focus(event: FocusEvent) {
            if (event.currentTarget instanceof Element && event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return
            if (event.type === 'focusin') {
                emit('focus', event)
                form.emitFormFocus()
                return
            }
            emit('blur', event)
            form.emitFormBlur()
        },
    }

    onMounted(() => {
        if (props.autofocus) timer = setTimeout(() => inputsRef.value?.[0]?.$el.focus(), props.autofocusDelay)
    })
    onScopeDispose(() => clearTimeout(timer))
    defineExpose({ inputsRef })
</script>

<template>
    <PinInputRoot
        v-bind="{ ...binding, ...form.ariaAttrs.value }"
        :id="form.id.value" :name="form.name.value" :type="type" :disabled="disabled"
        :aria-busy="loading || undefined" :class="ui.root({ class: theme?.root })" data-slot="root"
        @update:model-value="form.emitFormInput()" @complete="methods.complete"
        @focusin="methods.focus" @focusout="methods.focus"
    >
        <FieldAffix side="prefix" :text="prefix" />
        <template v-for="position in count" :key="position">
            <UIField
                :size="form.size.value" :variant="variant" :color="form.color.value" :fixed="fixed"
                :highlight="form.highlight.value" :disabled="disabled"
                :theme="{ root: ui.cell({ class: theme?.cell }), base: ui.base({ class: theme?.base }) }"
            >
                <template #editor="{ base }">
                    <PinInputInput
                        ref="inputs" :index="position - 1" :disabled="disabled" :class="base" data-slot="base"
                        :aria-label="t('pinInput.input', { index: position, length: count })"
                        v-bind="form.ariaAttrs.value"
                    />
                </template>
            </UIField>
            <span v-if="methods.separate(position)" data-slot="separator" aria-hidden="true" :class="ui.separator({ class: theme?.separator })">
                <slot name="separator" :index="position - 1"><UISeparator decorative class="w-3" size="sm" /></slot>
            </span>
        </template>
        <FieldAffix side="suffix" :text="suffix" />
    </PinInputRoot>
</template>
