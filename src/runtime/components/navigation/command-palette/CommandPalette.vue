<script setup lang="ts">
    import { get } from '@nuxt/ui/utils'
    import { createReusableTemplate } from '@vueuse/core'
    import { resolveIconName } from '../../../composables/useControlIcons'
    import { createSearchIndex } from '../../../composables/useSearch'
    import global from '../../../ui.theme'
    import UIScrollArea from '../../data/scroll-area/ScrollArea.vue'
    import UIButton from '../../element/button/Button.vue'
    import UIIcon from '../../element/icon/Icon.vue'
    import UISeparator from '../../element/separator/Separator.vue'
    import UITitle from '../../element/title/Title.vue'
    import UITransition from '../../element/transition/Transition.vue'
    import UIField from '../../form/field/Field.vue'
    import UIMenu from '../menu/Menu.vue'
    import recipe from './CommandPalette.theme'
    import type { CommandPalette as Palette } from './CommandPalette.types'
    import type { Menu } from '../menu/Menu.types'
    import type { ScrollAreaVirtualizeOptions } from '@nuxt/ui'
    import type { Slot } from 'vue'

    const props = withDefaults(defineProps<{
        groups?: Palette.Group[]
        items?: Palette.Item[]
        placeholder?: string
        autofocus?: boolean
        multiple?: boolean
        loading?: boolean
        close?: boolean
        back?: boolean
        icon?: string | false
        loadingIcon?: string
        selectedIcon?: string
        trailingIcon?: string
        childrenIcon?: string
        closeIcon?: string
        backIcon?: string
        color?: Menu.Props['color']
        size?: Menu.Props['size']
        variant?: Exclude<Menu.Props['variant'], 'pill'>
        valueKey?: string
        labelKey?: string
        descriptionKey?: string
        filterFields?: string[]
        ignoreFilter?: boolean
        virtualize?: boolean | ScrollAreaVirtualizeOptions
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
    }>(), {
        icon: undefined, autofocus: true, back: true, placeholder: 'Search commands…', size: 'sm', color: global.defaultVariants.color,
        labelKey: 'label', descriptionKey: 'description', closeIcon: 'x', backIcon: 'arrow-left', childrenIcon: 'chevron-right',
    })
    const emit = defineEmits<{ select: [item: Palette.Item], close: [], back: [] }>()
    const model = defineModel<Palette.Value | Palette.Value[] | undefined>({ default: undefined })
    const query = defineModel<string>('searchTerm')
    defineSlots<{
        empty?: Slot<{ searchTerm?: string }>
        footer?: Slot
        item?: Slot<Palette.Row & { index: number, active: boolean }>
        label?: Slot<Palette.Row & { index: number }>
        group?: Slot<{ group: Palette.Group, index: number }>
    }>()

    const [DefineRow, Row] = createReusableTemplate<{ row: Palette.Row, index: number }>()
    const keys = new WeakMap<Palette.Item, number>()
    let sequence = 0
    const id = useId()
    const ui = recipe()
    const field = useTemplateRef<{ inputRef?: HTMLInputElement }>('field')
    const menu = useTemplateRef<InstanceType<typeof UIMenu>>('menu')
    const list = useTemplateRef<{ viewport: HTMLElement, virtualizer?: { scrollToIndex: (index: number) => void } }>('list')
    const state = shallowReactive<{ path: { item: Palette.Item, term?: string }[], index?: number }>({ path: shallowReactive([]) })

    const methods = {
        key({ item, group }: Palette.Row) {
            const value = methods.resolveValue(item)
            if (typeof value !== 'object') return JSON.stringify([group.id, value])
            if (!keys.has(item)) keys.set(item, ++sequence)
            return JSON.stringify([group.id, keys.get(item)])
        },
        retire(element: Element) {
            element.setAttribute('inert', '')
            element.querySelector('[role="option"]')?.removeAttribute('id')
        },
        focus() {
            field.value?.inputRef?.focus({ preventScroll: true })
        },
        resolveValue(item: Palette.Item): Palette.Value {
            return props.valueKey ? get(item, props.valueKey) ?? item : item
        },
        selected(item: Palette.Item) {
            const value = methods.resolveValue(item)
            return Array.isArray(model.value) ? model.value.some(entry => toRaw(entry) === toRaw(value)) : toRaw(model.value) === toRaw(value)
        },
        resolveIcon(item: Palette.Item) {
            if (item.children?.length) return props.childrenIcon
            if (methods.selected(item) && props.selectedIcon) return props.selectedIcon
            return props.trailingIcon
        },
        back() {
            const previous = state.path.pop()
            if (!previous) return
            query.value = previous.term
            emit('back')
            methods.focus()
        },
        select(item: Palette.Item, event: MouseEvent) {
            if (item.disabled || item.loading || event.defaultPrevented) return
            if (item.children?.length) {
                event.preventDefault()
                state.path.push({ item, term: query.value })
                query.value = undefined
                methods.focus()
                return
            }
            const action = new CustomEvent('select', { cancelable: true, detail: { originalEvent: event } })
            item.onSelect?.(action)
            if (action.defaultPrevented) return event.preventDefault()
            const value = methods.resolveValue(item)
            if (props.multiple) {
                const values = Array.isArray(model.value) ? model.value : []
                model.value = methods.selected(item) ? values.filter(entry => toRaw(entry) !== toRaw(value)) : [...values, value]
            } else model.value = value
            emit('select', item)
            if (!props.multiple) emit('close')
        },
        option(index: number) {
            return list.value?.viewport?.querySelector<HTMLElement>(`[id="${id}-${index}"]`)
        },
        async move(index: number, scroll = true) {
            state.index = index
            if (!methods.option(index)) {
                list.value?.virtualizer?.scrollToIndex(index)
                await new Promise(requestAnimationFrame)
            }
            if (index !== state.index) return
            const ref = methods.option(index)
            if (scroll) ref?.scrollIntoView({ block: 'nearest' })
            menu.value?.preview(ref ? { ref } : undefined)
        },
        navigate(event: KeyboardEvent) {
            if (event.isComposing || event.altKey || event.metaKey || event.ctrlKey) return
            if (event.key === 'Escape' || (event.key === 'Backspace' && !query.value && branch.value)) {
                event.preventDefault()
                event.stopPropagation()
                if (branch.value) methods.back()
                else emit('close')
                return
            }
            if (!['ArrowDown', 'ArrowUp', 'Enter', 'Home', 'End'].includes(event.key)) return
            event.preventDefault()
            const options = enabled.value
            if (!options.length) return
            if (event.key === 'Enter') {
                const current = state.index ?? options[0]!
                methods.option(current)?.click()
                return
            }
            const position = options.indexOf(state.index ?? -1)
            const next = {
                ArrowDown: options[position + 1] ?? options[0],
                ArrowUp: options[position - 1] ?? options.at(-1),
                Home: options[0], End: options.at(-1),
            }[event.key]
            if (next !== undefined) methods.move(next)
        },
    }
    const branch = computed<Palette.Item | undefined>(() => state.path.at(-1)?.item)
    const sections = computed<{ group: Palette.Group, search: (term: string) => Palette.Item[] }[]>(() => {
        const groups = branch.value ? [{ id: 'children', items: branch.value.children }] : props.groups ?? [{ id: 'items', items: props.items }]
        return groups.map((group: Palette.Group) => ({
            group, search: createSearchIndex(group.items ?? [], props.filterFields ?? [props.labelKey, props.descriptionKey, 'keywords']),
        }))
    })
    const rows = computed<Palette.Row[]>(() => {
        const term = query.value?.trim() ?? ''
        return sections.value.flatMap(({ group, search }) => {
            const items = term && !props.ignoreFilter && !group.ignoreFilter ? search(term) : group.items ?? []
            return (group.postFilter?.(term, items) ?? items).map((item, index) => ({ group, item, first: index === 0 }))
        })
    })
    const enabled = computed<number[]>(() => rows.value.flatMap(({ item }, index) => item.disabled || item.loading ? [] : [index]))
    watch(rows, async () => {
        state.index = undefined
        menu.value?.preview()
        list.value?.viewport?.scrollTo(0, 0)
        await nextTick()
        const first = enabled.value[0]
        if (query.value && first !== undefined) methods.move(first, false)
    })
    defineExpose({ focus: methods.focus, back: methods.back })
</script>

<template>
    <div :class="ui.root({ class: theme?.root })">
        <div :class="ui.header({ class: theme?.header })">
            <UIButton v-if="branch && back" :icon="resolveIconName(backIcon)" variant="ghost" :size="size" aria-label="Back" @click="methods.back" />
            <UIField
                ref="field" v-model="query" variant="none" type="text" inputmode="search" role="combobox" aria-autocomplete="list" aria-expanded="true"
                :aria-controls="id" :aria-activedescendant="state.index === undefined ? undefined : `${id}-${state.index}`"
                :aria-label="branch?.placeholder ?? placeholder" :placeholder="branch?.placeholder ?? placeholder"
                :class="ui.input({ class: theme?.input })" :autofocus="autofocus" :size="size"
                :icon="icon ? resolveIconName(icon) : undefined" :search="!icon && icon !== false" :loading="loading" :loading-icon="loadingIcon ? resolveIconName(loadingIcon) : undefined"
                @keydown="methods.navigate"
            />
            <UIButton v-if="close" :icon="resolveIconName(closeIcon)" variant="ghost" :size="size" aria-label="Close" @click="emit('close')" />
        </div>
        <UISeparator decorative />
        <UIMenu ref="menu" as="div" orientation="vertical" :size="size" :listbox="list?.viewport" :multiple="multiple">
            <template #listbox="{ ui: styles, entry }">
                <DefineRow v-slot="{ row, index }">
                    <div :class="ui.row({ class: theme?.row })">
                        <div v-if="row.first && row.group.label" :class="ui.label({ class: theme?.label })">
                            <slot name="group" :group="row.group" :index="index"><UITitle inline size="inherit" :title="row.group.label" /></slot>
                        </div>
                        <component
                            :is="entry" :id="`${id}-${index}`" role="option" :tabindex="-1" :item="row.item"
                            :styles="styles" :size="size" :label-key="labelKey" :description-key="descriptionKey"
                            :active="methods.selected(row.item)" :active-color="color" :active-variant="variant ?? 'soft'"
                            :aria-selected="methods.selected(row.item)" :aria-disabled="!!(row.item.disabled || row.item.loading)"
                            :to="row.item.to" :href="row.item.href" :target="row.item.target" :tooltip="row.item.tooltip"
                            @mousedown.prevent @pointermove="!row.item.disabled && !row.item.loading && (state.index = index)"
                            @click="methods.select(row.item, $event)"
                        >
                            <template v-if="$slots.item" #default><slot name="item" v-bind="row" :index="index" :active="methods.selected(row.item)" /></template>
                            <template v-if="$slots.label" #label><slot name="label" v-bind="row" :index="index" /></template>
                            <template v-if="methods.resolveIcon(row.item)" #trailing><UIIcon :name="resolveIconName(methods.resolveIcon(row.item)!)" size="1em" /></template>
                        </component>
                    </div>
                </DefineRow>
                <UIScrollArea
                    :id="id" ref="list" role="listbox" :aria-multiselectable="multiple" :aria-busy="loading"
                    :aria-label="placeholder" :tabindex="-1" :items="virtualize ? rows : undefined" :virtualize="virtualize"
                    :class="ui.list({ class: theme?.list })"
                >
                    <template #default="{ item, index }">
                        <Row v-if="virtualize" :row="item" :index="index" />
                        <UITransition v-else group tag="div" class="relative" data-menu-transition @before-leave="methods.retire">
                            <Row v-for="(row, position) in rows" :key="methods.key(row)" :row="row" :index="position" />
                        </UITransition>
                    </template>
                </UIScrollArea>
            </template>
        </UIMenu>
        <div v-if="!rows.length" role="status" :class="ui.empty({ class: theme?.empty })">
            <slot name="empty" :search-term="query">{{ loading ? 'Loading…' : 'No results' }}</slot>
        </div>
        <template v-if="$slots.footer">
            <UISeparator decorative />
            <div :class="ui.footer({ class: theme?.footer })"><slot name="footer" /></div>
        </template>
    </div>
</template>
