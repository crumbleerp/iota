<script setup lang="ts">
    import global from '../../../ui.theme'
    import UITransition from '../../element/transition/Transition.vue'
    import UIMenu from '../menu/Menu.vue'
    import recipe from './Tabs.theme'
    import type { Tabs } from './Tabs.types'
    import type { Menu } from '../menu/Menu.types'
    import type { Component } from 'vue'

    const props = withDefaults(defineProps<{
        as?: string | Component
        drag?: Pick<Menu.Drag, 'move'>
        sortable?: Menu.Props['sortable']
        allowEmpty?: boolean
        defaultValue?: string | number
        orientation?: Menu.Props['orientation']
        activationMode?: 'manual' | 'automatic'
        labelKey?: string
        valueKey?: string
        label?: string
        content?: boolean
        unmountOnHide?: boolean
        color?: Menu.Props['color']
        variant?: Menu.Props['variant']
        size?: Menu.Props['size']
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
    }>(), {
        as: 'div', orientation: 'horizontal', labelKey: 'label', valueKey: 'value',
        content: true, unmountOnHide: true, size: 'md',
    })
    const emit = defineEmits<{ drag: [event: Menu.DragEvent] }>()
    const items = defineModel<Tabs.Item[]>('items', { default: () => [] })
    const model = defineModel<string | number>()
    const id = useId()

    const methods = {
        reorder(order: Menu.Props['items']) {
            if (!order) return
            const active = items.value[selected.value]
            if (active) model.value = methods.resolveValue(active, selected.value)
            items.value = order.flat().map(entry => items.value[Number(entry.index)]!)
        },
        resolveValue(item: Tabs.Item, index: number) {
            const value = item[props.valueKey]
            return typeof value === 'number' || typeof value === 'string' ? value : String(index)
        },
        select(index: number, event: Event) {
            const item = items.value[index]
            if (!item || item.disabled) return
            item.onSelect?.(event)
            if (!event.defaultPrevented) model.value = methods.resolveValue(item, index)
        },
    }

    const styles = computed<ReturnType<typeof recipe>>(() => recipe({ orientation: props.orientation, filled: !props.variant || props.variant === 'pill' || global.filled.some(value => value === props.variant) }))
    const selected = computed<number>(() => {
        if (props.allowEmpty && model.value === undefined && props.defaultValue === undefined) return -1
        const index = items.value.findIndex((item, position) => !item.disabled && methods.resolveValue(item, position) === (model.value ?? props.defaultValue))
        return index < 0 ? items.value.findIndex(item => !item.disabled) : index
    })
    const controls = computed<Menu.Item[]>(() => items.value.map((item, index) => ({
        index, 'aria-label': item['aria-label'], drag: item.drag, label: String(item[props.labelKey] ?? ''), value: String(methods.resolveValue(item, index)),
        icon: item.icon, activeIcon: item.activeIcon, avatar: item.avatar, badge: item.badge, kbds: item.kbds, chip: item.chip, tooltip: item.tooltip, disabled: item.disabled,
        class: styles.value.trigger({ class: [props.theme?.trigger, item.class] }),
        active: selected.value === index,
        onSelect: event => methods.select(index, event),
    })))
</script>

<template>
    <component :is="as" :class="styles.root({ class: theme?.root })">
        <UIMenu
            :drag="drag" :sortable="sortable" @drag="emit('drag', $event)" @update:items="methods.reorder"
            as="div" :aria-label="label" :items="controls" :tablist="{ id, content, focus: selected < 0 ? items.findIndex(item => !item.disabled) : selected, manual: activationMode === 'manual' }"
            :orientation="orientation" :size="size" :variant="variant" :color="color"
            :class="styles.list({ class: theme?.list })" :theme="{ group: theme?.group }"
        >
            <template v-if="$slots.leading" #item-leading="{ index }"><slot name="leading" :item="items[index]" :index="index" /></template>
            <template v-if="$slots.default" #item-label="{ index }"><slot :item="items[index]" :index="index" /></template>
            <template v-if="$slots.trailing" #item-trailing="{ index }"><slot name="trailing" :item="items[index]" :index="index" /></template>
        </UIMenu>
        <div v-if="content" :class="styles.panels({ class: theme?.panels })">
            <UITransition v-for="(item, index) in items" :key="methods.resolveValue(item, index)" variant="blur">
                <div
                    v-if="!unmountOnHide || index === selected" v-show="unmountOnHide || index === selected"
                    :id="`${id}-panel-${index}`" role="tabpanel" :aria-labelledby="`${id}-tab-${index}`"
                    :inert="index !== selected" tabindex="0" :class="styles.content({ class: theme?.content })"
                >
                    <slot :name="item.slot ?? 'content'" :item="item" :index="index">{{ item.content }}</slot>
                </div>
            </UITransition>
        </div>
    </component>
</template>
