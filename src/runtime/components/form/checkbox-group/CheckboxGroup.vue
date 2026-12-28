<script setup lang="ts" generic="T extends CheckboxGroupItem[] = CheckboxGroupItem[], Name extends UI.Icon.Name = UI.Icon.Name">
    import NuxtCheckboxGroup from '@nuxt/ui/components/CheckboxGroup.vue'
    import { playIcons } from '../../../composables/useControlIcons'
    import { useFormModel } from '../../../composables/useFormModel'
    import UITitle from '../../element/title/Title.vue'
    import { createIndicator } from '../../internal/control-content/ControlContent.utils'
    import type { CheckboxGroupItem, CheckboxGroupProps, CheckboxGroupSlots } from '@nuxt/ui'

    const props = defineProps<{
        name?: string
        valueKey?: string
        items?: T
        legend?: string
        icon?: Name
        indicator?: CheckboxGroupProps['indicator']
        theme?: CheckboxGroupProps['ui']
    } & /* @vue-ignore */ Omit<CheckboxGroupProps<T>, 'valueKey' | 'items' | 'legend' | 'icon' | 'indicator' | 'ui'>>()
    const emit = defineEmits<{ change: [event: Event] }>()
    defineSlots<CheckboxGroupSlots>()
    const binding = useFormModel<unknown[]>(() => props.name)

    const methods = {
        resolveItem(item: CheckboxGroupItem): CheckboxGroupItem {
            if (!item || typeof item !== 'object' || typeof item.icon !== 'string') return item
            return { ...item, icon: createIndicator(item.icon as UI.Icon.Name) }
        },
        activate(event: MouseEvent) {
            if (!(event.target instanceof Element)) return
            const button = event.target.closest('[role="checkbox"]:not(:disabled, [aria-disabled="true"])')
            const item = button?.closest('[data-slot="item"]')
            if (item) requestAnimationFrame(() => playIcons(item, '[data-slot="icon"]'))
        },
    }
</script>

<template>
    <NuxtCheckboxGroup v-bind="binding" :name="name"
                       :items="props.items?.map(methods.resolveItem)" :value-key="valueKey" :ui="theme"
                       :indicator="indicator" :icon="indicator === 'hidden' && !icon ? undefined : createIndicator(icon ?? 'check')"
                       @click.capture="methods.activate" @change="emit('change', $event)"
    >
        <template v-if="legend || $slots.legend" #legend>
            <UITitle inline size="inherit" :title="legend">
                <template v-if="$slots.legend" #title><slot name="legend" /></template>
            </UITitle>
        </template>
        <template v-if="$slots.label" #label="scope"><slot name="label" v-bind="scope" /></template>
        <template v-if="$slots.description" #description="scope"><slot name="description" v-bind="scope" /></template>
    </NuxtCheckboxGroup>
</template>
