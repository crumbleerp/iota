<script setup lang="ts" generic="T = boolean, Name extends UI.Icon.Name = UI.Icon.Name">
    import NuxtCheckbox from '@nuxt/ui/components/Checkbox.vue'
    import { playIcons } from '../../../composables/useControlIcons'
    import { useFormModel } from '../../../composables/useFormModel'
    import UITitle from '../../element/title/Title.vue'
    import { createIndicator } from '../../internal/control-content/ControlContent.utils'
    import type { CheckboxProps, CheckboxSlots } from '@nuxt/ui'

    const props = defineProps<{
        name?: string
        label?: string
        description?: string
        indicator?: CheckboxProps['indicator']
        icon?: Name | UI.Icon.Groups['leading'][number]
        indeterminateIcon?: Name | UI.Icon.Groups['leading'][number]
        theme?: CheckboxProps['ui']
    } & /* @vue-ignore */ Omit<CheckboxProps<T>, 'ui' | 'icon' | 'indeterminateIcon' | 'label' | 'description' | 'indicator'>>()
    const emit = defineEmits<{
        'update:modelValue': [value: T | 'indeterminate']
        change: [event: Event]
    }>()
    defineSlots<CheckboxSlots>()
    const binding = useFormModel(() => props.name)

    const control = useTemplateRef<{ $el: HTMLElement }>('control')

    const methods = {
        async change(event: Event) {
            emit('change', event)
            await nextTick()
            playIcons(control.value?.$el, '[data-slot="icon"]')
        },
    }
</script>

<template>
    <NuxtCheckbox v-bind="binding" :name="name"
                  ref="control"
                  :label="label"
                  :description="description"
                  :indicator="indicator"
                  :icon="indicator === 'hidden' && !icon ? undefined : createIndicator(icon ?? 'check')"
                  :indeterminate-icon="createIndicator(indeterminateIcon ?? 'minus')"
                  :ui="theme"
                  @update:model-value="emit('update:modelValue', $event)"
                  @change="methods.change"
    >
        <template v-if="label || $slots.label" #label="scope">
            <UITitle inline size="inherit" :title="label">
                <template v-if="$slots.label" #title><slot name="label" v-bind="scope" /></template>
            </UITitle>
        </template>
        <template v-if="description || $slots.description" #description="scope">
            <UITitle inline size="inherit" :description="description">
                <template v-if="$slots.description" #description><slot name="description" v-bind="scope" /></template>
            </UITitle>
        </template>
    </NuxtCheckbox>
</template>
