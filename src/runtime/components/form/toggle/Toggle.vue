<script setup lang="ts" generic="Name extends UI.Icon.Name = UI.Icon.Name">
    import { useFormField } from '@nuxt/ui/composables/useFormField'
    import { Toggle as Press } from 'reka-ui'
    import { useFormModel } from '../../../composables/useFormModel'
    import UIButton from '../../element/button/Button.vue'
    import { TOGGLE_DEFAULTS } from './Toggle.const'
    import type { Toggle } from './Toggle.types'
    import type { Control } from '../../internal/control-content/ControlContent.types'
    import type { Hint } from '../../overlay/tooltip/Tooltip.types'
    import type { ButtonProps } from '@nuxt/ui'

    defineOptions({ inheritAttrs: false })
    const props = withDefaults(defineProps<Toggle.Base & Control.Accessories & Hint & Control.Icons<Name> & {
        modelValue?: boolean
        defaultValue?: boolean
    } & /* @vue-ignore */ Toggle.Item<Name>>(), { ...TOGGLE_DEFAULTS, modelValue: undefined, chip: undefined })
    const emit = defineEmits<{ 'update:modelValue': [value: boolean], change: [event: Event] }>()
    const slots = defineSlots<Toggle.Slots>()

    const field = useFormField<ButtonProps>(props)
    const binding = useFormModel<boolean>(() => field.name.value)

    function update(value: boolean) {
        binding.value['onUpdate:modelValue']?.(value)
        emit('update:modelValue', value)
        emit('change', new CustomEvent('change', { detail: value }))
        field.emitFormChange()
        field.emitFormInput()
    }
</script>

<template>
    <Press
        v-slot="{ pressed, disabled: inactive }" as-child
        :disabled="field.disabled.value" :model-value="binding.modelValue ?? modelValue"
        :name="field.disabled.value ? undefined : field.name.value" :default-value="defaultValue"
        :required="required" @update:model-value="update"
    >
        <UIButton
            v-bind="{ ...field.ariaAttrs.value, ...$attrs }"
            :id="field.id.value" :active="!!pressed" :disabled="inactive"
            :color="field.color.value ?? 'neutral'" :size="field.size.value"
            :avatar="avatar" :chip="chip" :badge="badge" :kbds="kbds" :tooltip="tooltip"
            :icon="icon" :leading-icon="leadingIcon" :trailing-icon="trailingIcon" :loading-icon="loadingIcon"
            :variant="variant" :active-color="activeColor" :active-variant="activeVariant"
            @focus="field.emitFormFocus" @blur="field.emitFormBlur"
        >
            <template v-for="(_, slot) in slots" #[slot]="scope">
                <slot :name="slot" v-bind="scope" />
            </template>
        </UIButton>
    </Press>
</template>
