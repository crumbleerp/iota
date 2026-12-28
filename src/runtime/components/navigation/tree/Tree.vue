<script setup lang="ts">
    import { useLocale } from '@nuxt/ui/composables/useLocale'
    import { get } from '@nuxt/ui/utils'
    import { resolveIconName } from '../../../composables/useControlIcons'
    import { useSelection } from '../../../composables/useSelection'
    import { useTypeahead } from '../../../composables/useTypeahead'
    import UIMenu from '../menu/Menu.vue'
    import type { Tree } from './Tree.types'
    import type { Menu } from '../menu/Menu.types'

    const props = withDefaults(defineProps<{
        as?: string
        labelKey?: string
        getKey?: (item: Tree.Item) => string
        multiple?: boolean
        nested?: boolean
        loop?: boolean
        disabled?: boolean
        checkbox?: boolean
        propagateSelect?: boolean
        bubbleSelect?: boolean
        selectionBehavior?: 'toggle' | 'replace'
        color?: Menu.Props['color']
        variant?: Menu.Props['variant']
        size?: Menu.Props['size']
        collapsedIcon?: string
        expandedIcon?: string
        trailingIcon?: string
        drag?: Menu.Drag
        defaultValue?: Tree.Item | Tree.Item[]
        defaultExpanded?: string[]
        theme?: Menu.Props['theme']
    }>(), { as: 'div', labelKey: 'label', nested: true, selectionBehavior: 'toggle' })
    const emit = defineEmits<{ drag: [event: Menu.DragEvent], select: [event: CustomEvent<Tree.Item>], toggle: [event: CustomEvent<Tree.Item>] }>()
    const items = defineModel<Tree.Item[]>('items', { default: () => [] })
    const model = defineModel<Tree.Item | Tree.Item[]>()
    const expanded = defineModel<string[]>('expanded')
    const branches = useSelection(expanded)
    const typeahead = useTypeahead()
    const { dir } = useLocale()
    const state = ref<{ focus?: string }>({})

    const methods = {
        resolveIcon(item: Tree.Item): Menu.Item['icon'] {
            if (item.icon) return item.icon
            return item.children ? resolveIconName(props.collapsedIcon ?? 'folder') : 'file'
        },
        resolveExpanded(item: Tree.Item): Menu.Item['activeIcon'] {
            if (item.activeIcon) return item.activeIcon
            if (!item.children) return
            return props.expandedIcon ? resolveIconName(props.expandedIcon) : { name: 'folder', state: 'open', speed: 2 }
        },
        resolveKey(item: Tree.Item): string {
            return props.getKey?.(item) ?? item.value ?? String(get(item, props.labelKey))
        },
        collect(nodes: Tree.Item[], visible = false): Tree.Item[] {
            return nodes.flatMap(item => item.children && (!visible || branches.includes(methods.resolveKey(item)))
                ? [item, ...methods.collect(item.children, visible)] : [item])
        },
        toggle(item: Tree.Item) {
            const event = new CustomEvent('toggle', { cancelable: true, detail: item })
            item.onToggle?.(event)
            emit('toggle', event)
            if (!event.defaultPrevented) branches.toggle(methods.resolveKey(item), true, true)
        },
        select(item: Tree.Item) {
            if (props.disabled || item.disabled) return
            const event = new CustomEvent('select', { cancelable: true, detail: item })
            item.onSelect?.(event)
            emit('select', event)
            if (event.defaultPrevented) return
            const key = methods.resolveKey(item)
            if (!props.multiple) {
                model.value = selected.value.has(key) && props.selectionBehavior === 'toggle' ? undefined : item
                return
            }
            const next = new Set(props.selectionBehavior === 'replace' ? [] : selected.value)
            const remove = next.has(key)
            for (const node of props.propagateSelect ? methods.collect([item]) : [item]) {
                if (node.disabled) continue
                if (remove) next.delete(methods.resolveKey(node))
                else next.add(methods.resolveKey(node))
            }
            const nodes = methods.collect(items.value)
            if (props.bubbleSelect) {
                for (const node of nodes.toReversed()) {
                    const children = node.children?.filter(child => !child.disabled)
                    if (!children?.length || node.disabled) continue
                    if (children.every(child => next.has(methods.resolveKey(child)))) next.add(methods.resolveKey(node))
                    else next.delete(methods.resolveKey(node))
                }
            }
            model.value = nodes.filter(node => next.has(methods.resolveKey(node)))
        },
        check(keys: string[]) {
            const changed = methods.collect(items.value).find(item => selected.value.has(methods.resolveKey(item)) !== keys.includes(methods.resolveKey(item)))
            if (changed) methods.select(changed)
        },
        createRows(nodes: Tree.Item[], level = 1): Menu.Item[] {
            return nodes.flatMap((item, index) => {
                const value = methods.resolveKey(item)
                const branch = !!item.children
                const open = branch && branches.includes(value)
                const children = item.children && (props.nested || open) ? methods.createRows(item.children, level + 1) : undefined
                const row: Menu.Item = {
                    ...item, value, source: item, label: String(get(item, props.labelKey)),
                    node: { level, count: nodes.length, position: index + 1, tabIndex: focus.value === value ? 0 : -1, toggle: branch ? () => methods.toggle(item) : undefined },
                    active: selected.value.has(value), open: branch ? open : undefined,
                    children: props.nested ? children : undefined,
                    drag: props.nested ? { move: item.drag?.move ?? props.drag?.move, into: branch && (item.drag?.into ?? props.drag?.into) } : undefined,
                    icon: methods.resolveIcon(item),
                    activeIcon: methods.resolveExpanded(item),
                    onSelect: () => methods.select(item),
                }
                if (branch && (!children?.length || !props.nested)) {
                    row.trailingIcon = props.trailingIcon ?? 'chevron-down'
                    if (open) row.icon = row.activeIcon
                    row.activeIcon = undefined
                    row.onSelect = () => methods.toggle(item)
                }
                return props.nested ? [row] : [row, ...children ?? []]
            })
        },
        drag(event: Menu.DragEvent) {
            if (event.phase === 'drop' && event.placement === 'inside' && event.target?.value && !branches.includes(event.target.value)) {
                branches.toggle(event.target.value, true, true)
            }
            emit('drag', event)
        },
        restore(rows: Menu.Props['items']): Tree.Item[] {
            return rows?.flat().map(row => {
                const item = row.source as Tree.Item
                return row.children ? { ...item, children: methods.restore(row.children) } : item
            }) ?? []
        },
        navigate(event: KeyboardEvent) {
            if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing || event.defaultPrevented) return
            const target = event.target
            if (!(target instanceof HTMLElement) || target.role !== 'treeitem' || !(event.currentTarget instanceof HTMLElement)) return
            const rows = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="treeitem"]:not([disabled], [aria-disabled="true"], [inert] *)'))
            const index = rows.indexOf(target)
            const level = Number(target.ariaLevel)
            let next: HTMLElement | undefined
            if (event.key === 'Home') next = rows[0]
            else if (event.key === 'End') next = rows.at(-1)
            else if (event.key === 'ArrowDown') next = rows[index + 1] ?? (props.loop ? rows[0] : undefined)
            else if (event.key === 'ArrowUp') next = rows[index - 1] ?? (props.loop ? rows.at(-1) : undefined)
            else if (event.key === (dir.value === 'rtl' ? 'ArrowLeft' : 'ArrowRight')) {
                if (target.ariaExpanded === 'false') target.click()
                else if (Number(rows[index + 1]?.ariaLevel) > level) next = rows[index + 1]
            }
            else if (event.key === (dir.value === 'rtl' ? 'ArrowRight' : 'ArrowLeft')) {
                if (target.ariaExpanded === 'true') target.click()
                else next = rows.slice(0, index).findLast(row => Number(row.ariaLevel) < level)
            }
            else if (event.key === ' ') {
                const item = visible.value.find(node => methods.resolveKey(node) === target.dataset.node)
                if (item) methods.select(item)
            }
            else if (event.key.length === 1) next = typeahead.find(rows, index, event.key)
            else return
            event.preventDefault()
            next?.focus()
        },
        focus(event: FocusEvent) {
            if (event.target instanceof HTMLElement && event.target.dataset.node) state.value.focus = event.target.dataset.node
        },
    }
    const selected = computed<Set<string>>(() => new Set([model.value ?? []].flat().map(methods.resolveKey)))
    const visible = computed<Tree.Item[]>(() => methods.collect(items.value, true).filter(item => !item.disabled))
    const focus = computed<string | undefined>(() => {
        const keys = visible.value.map(methods.resolveKey)
        return state.value.focus && keys.includes(state.value.focus) ? state.value.focus : keys.find(key => selected.value.has(key)) ?? keys[0]
    })
    const rows = computed<Menu.Item[]>(() => methods.createRows(items.value))

    if (model.value === undefined && props.defaultValue) model.value = props.defaultValue
    expanded.value ??= props.defaultExpanded ?? methods.collect(items.value).filter(item => item.defaultExpanded).map(methods.resolveKey)
</script>

<template>
    <UIMenu
        :as="as" :multiple="multiple" role="tree" :aria-multiselectable="multiple || undefined" orientation="vertical"
        :items="rows" :disabled="disabled" :size="size" :color="color" :variant="variant" :theme="theme"
        :trailing-icon="trailingIcon" :checkbox="checkbox" :checked="[...selected]" :drag="nested ? drag : undefined"
        @update:checked="methods.check" @update:items="items = methods.restore($event)" @drag="methods.drag"
        @keydown.capture="methods.navigate" @focusin="methods.focus"
    >
        <template v-for="name in Object.keys($slots)" #[name]="scope">
            <slot :name="name" v-bind="scope" :item="scope.item?.source" />
        </template>
    </UIMenu>
</template>
