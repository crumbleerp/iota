<script setup lang="ts">
    import { get } from '@nuxt/ui/utils'
    import { resolveIconName } from '../../../composables/useControlIcons'
    import { useRovingFocus } from '../../../composables/useRovingFocus'
    import { useSelection } from '../../../composables/useSelection'
    import UIButton from '../../element/button/Button.vue'
    import UICard from '../../element/card/Card.vue'
    import UICollapsible from '../../element/collapsible/Collapsible.vue'
    import UITitle from '../../element/title/Title.vue'
    import UIMenu from '../../navigation/menu/Menu.vue'
    import recipe from './Accordion.theme'
    import type { Accordion } from './Accordion.types'
    import type { Menu } from '../../navigation/menu/Menu.types'

    const props = withDefaults(defineProps<{
        variant?: keyof typeof recipe.variants.variant
        as?: string
        drag?: Pick<Menu.Drag, 'move'>
        checkbox?: Menu.Props['checkbox']
        sortable?: Menu.Props['sortable']
        type?: 'single' | 'multiple'
        defaultValue?: string | string[]
        collapsible?: boolean
        unmountOnHide?: boolean
        disabled?: boolean
        heading?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
        labelKey?: string
        valueKey?: string
        trailingIcon?: string
        theme?: Accordion.Item['theme']
    }>(), {
        as: 'div', variant: 'plain', type: 'single', collapsible: true, unmountOnHide: true,
        heading: 'h3', labelKey: 'label', valueKey: 'value',
    })
    const emit = defineEmits<{ drag: [event: Menu.DragEvent] }>()
    const items = defineModel<Accordion.Item[]>('items', { default: () => [] })
    const checked = defineModel<string[]>('checked')
    const model = defineModel<string | string[]>()
    defineSlots<Accordion.Slots>()

    const id = useId()
    const root = useTemplateRef<HTMLElement>('root')
    const focus = useRovingFocus(root, '[data-accordion]', '[data-accordion-trigger]:not(:disabled)')
    const selection = useSelection(model)
    const styles = computed<ReturnType<typeof recipe>>(() => recipe({ variant: props.variant }))
    const rows = computed<Accordion.Row[]>(() =>
        items.value.map((item, index) => {
            const value = String(get(item, props.valueKey) ?? index)
            return {
                item, index, value, ui: styles.value, open: selection.includes(value),
                label: String(get(item, props.labelKey) ?? ''),
                trigger: `${id}-trigger-${encodeURIComponent(value)}`,
            }
        }))

    const methods = {
        reorder(order: Menu.Props['items']) {
            if (order) items.value = order.flat().map(entry => items.value[Number(entry.index)]!)
        },
        resolveTrailing(item: Accordion.Item): UI.Icon.Item<UI.Icon.Name> {
            const icon = item.trailingIcon ?? props.trailingIcon ?? 'chevron-down'
            if (typeof icon === 'string') return resolveIconName(icon)
            return icon
        },
        toggle(value: string, open: boolean) {
            if (!open && props.type === 'single' && !props.collapsible) return
            selection.toggle(value, props.type === 'multiple', props.collapsible)
        },
        navigate(event: KeyboardEvent) {
            if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return
            if (!(event.target instanceof HTMLElement) || !event.target.hasAttribute('data-accordion-trigger')) return
            const controls = focus.getControls()
            const index = controls.indexOf(event.target)
            if (index < 0) return
            if (event.key === 'Home') controls[0]?.focus()
            else if (event.key === 'End') controls.at(-1)?.focus()
            else if (event.key === 'ArrowDown') focus.step(controls, index, 1)?.focus()
            else if (event.key === 'ArrowUp') focus.step(controls, index, -1)?.focus()
            else return
            event.preventDefault()
        },
    }

    if (model.value === undefined && props.defaultValue !== undefined) model.value = props.defaultValue
</script>

<template>
    <component :is="as" ref="root" data-accordion :class="styles.root({ class: theme?.root })" @keydown="methods.navigate">
        <UIMenu
            v-model:checked="checked" :checkbox="checkbox"
            as="div" orientation="vertical" size="md" :items="rows.map(row => ({ row, checkbox: row.item.checkbox, index: row.index, label: row.label, value: row.value, disabled: row.item.disabled, drag: row.item.drag }))" :drag="drag" :sortable="sortable" @drag="emit('drag', $event)" :disabled="disabled"
            :theme="{ list: styles.list(), viewport: styles.viewport(), surface: theme?.surface }"
            @update:items="methods.reorder"
        >
            <template #row="{ item: { row }, choice, movable, follow, leave }">
                <div :id="row.trigger + '-layout'" class="min-h-0 flow-root">
                    <component
                        :is="variant === 'card' ? UICard : 'div'"
                        :class="styles.item({ class: [theme?.item, row.item.theme?.item, row.item.class] })"
                        v-bind="variant === 'card' ? { theme: { body: styles.cardBody({ class: theme?.cardBody }) } } : {}"
                    >
                        <UICollapsible
                            :layout-id="row.trigger + '-layout'"
                            :heading="heading" :labelled-by="row.trigger" :open="row.open"
                            :disabled="disabled || row.item.disabled" :unmount-on-hide="unmountOnHide"
                            :theme="{
                                header: styles.header({ class: [theme?.header, row.item.theme?.header] }),
                                content: styles.content({ class: [theme?.content, row.item.theme?.content] }),
                            }"
                            @update:open="methods.toggle(row.value, $event)"
                        >
                            <UIButton
                                v-bind="choice"
                                :id="row.trigger" data-accordion-trigger shared-indicator block variant="ghost"
                                :data-sort-control="movable || undefined"
                                :aria-keyshortcuts="movable ? 'Alt+ArrowUp Alt+ArrowDown' : undefined"
                                @pointerenter="follow($event)" @pointerleave="leave()"
                                @focus="follow($event)" @blur="leave()"
                                :aria-disabled="row.open && type === 'single' && !collapsible || undefined"
                                :chip="row.item.chip" :tooltip="row.item.tooltip === true ? row.label : row.item.tooltip"
                                :avatar="row.item.avatar" :badge="row.item.badge" :kbds="row.item.kbds"
                                :icon="row.open && row.item.activeIcon ? row.item.activeIcon : row.item.icon"
                                :trailing-icon="methods.resolveTrailing(row.item)"
                                :theme="{
                                    base: styles.trigger({ class: [theme?.trigger, row.item.theme?.trigger] }),
                                    label: styles.control(),
                                    leadingIcon: styles.leadingIcon({ class: [theme?.leadingIcon, row.item.theme?.leadingIcon] }),
                                    trailingIcon: styles.trailingIcon({ class: [theme?.trailingIcon, row.item.theme?.trailingIcon] }),
                                }"
                            >
                                <template v-if="$slots.leading" #leading><slot name="leading" v-bind="row" /></template>
                                <UITitle inline :size="row.item.description ? 'sm' : 'inherit'" :description="row.item.description" :theme="{ root: styles.label({ class: [theme?.label, row.item.theme?.label] }) }">
                                    <template #title><slot v-bind="row">{{ row.label }}</slot></template>
                                </UITitle>
                                <template v-if="$slots.trailing" #trailing><slot name="trailing" v-bind="row" /></template>
                            </UIButton>
                            <template #content>
                                <slot :name="row.item.slot || 'content'" v-bind="row">
                                    <div data-slot="body" :class="styles.body({ class: [theme?.body, row.item.theme?.body] })">
                                        <slot :name="row.item.slot ? row.item.slot + '-body' : 'body'" v-bind="row">{{ row.item.content }}</slot>
                                    </div>
                                </slot>
                            </template>
                        </UICollapsible>
                    </component>
                </div>
            </template>
        </UIMenu>
    </component>
</template>
