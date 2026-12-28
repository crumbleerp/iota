<script setup lang="ts" generic="T = boolean, Name extends UI.Icon.Name = UI.Icon.Name">
    import NuxtSwitch from '@nuxt/ui/components/Switch.vue'
    import { h } from 'vue'
    import { playIcons } from '../../../composables/useControlIcons'
    import { useFormModel } from '../../../composables/useFormModel'
    import UITitle from '../../element/title/Title.vue'
    import { createIndicator } from '../../internal/control-content/ControlContent.utils'
    import Loader from '../../internal/loader/Loader.vue'
    import type { SwitchProps, SwitchSlots } from '@nuxt/ui'

    const props = defineProps<{
        name?: string
        label?: string
        description?: string
        checkedIcon?: Name | UI.Icon.Groups['leading'][number]
        uncheckedIcon?: Name | UI.Icon.Groups['leading'][number]
        loadingIcon?: Name | UI.Icon.Groups['leading'][number]
        theme?: SwitchProps['ui']
    } & /* @vue-ignore */ Omit<SwitchProps<T>, 'ui' | 'label' | 'description' | 'checkedIcon' | 'uncheckedIcon' | 'loadingIcon'>>()
    const emit = defineEmits<{
        'update:modelValue': [value: T]
        change: [event: Event]
    }>()
    defineSlots<SwitchSlots>()
    const binding = useFormModel(() => props.name)

    const control = useTemplateRef<{ $el: HTMLElement }>('control')
    const methods = {
        renderLoader() {
            const icon = props.loadingIcon
            return h(Loader, { icon: typeof icon === 'string' ? { name: icon } : icon })
        },
        async change(event: Event) {
            emit('change', event)
            await nextTick()
            const root = control.value?.$el
            const checked = root?.querySelector('[role="switch"]')?.ariaChecked === 'true'
            if (checked && props.checkedIcon) playIcons(root, '[data-slot="icon"]:first-child')
            if (!checked && props.uncheckedIcon) playIcons(root, '[data-slot="icon"]:last-child')
        },
    }
</script>

<template>
    <NuxtSwitch v-bind="binding" :name="name"
                ref="control" :label="label" :description="description" :ui="theme"
                :checked-icon="checkedIcon && createIndicator(checkedIcon)"
                :unchecked-icon="uncheckedIcon && createIndicator(uncheckedIcon)"
                :loading-icon="methods.renderLoader"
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
    </NuxtSwitch>
</template>
