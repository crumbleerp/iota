<script setup lang="ts">
    import { useLocale } from '@nuxt/ui/composables/useLocale'
    import { omit, pick } from '@nuxt/ui/utils'
    import { pickLinkProps } from '@nuxt/ui/utils/link'
    import { playIcons, resolveIconName } from '../../../composables/useControlIcons'
    import { useDrag } from '../../../composables/useDrag'
    import { useIndicator } from '../../../composables/useIndicator'
    import { prefersReducedMotion, resolvePress, useMotion } from '../../../composables/useMotion'
    import { useRovingFocus } from '../../../composables/useRovingFocus'
    import { useSelection } from '../../../composables/useSelection'
    import { useTypeahead } from '../../../composables/useTypeahead'
    import global from '../../../ui.theme'
    import UICollapsible from '../../element/collapsible/Collapsible.vue'
    import UIIcon from '../../element/icon/Icon.vue'
    import UISeparator from '../../element/separator/Separator.vue'
    import { BLUR } from '../../element/transition/Transition.const'
    import UIField from '../../form/field/Field.vue'
    import ControlContent from '../../internal/control-content/ControlContent.vue'
    import Indicator from '../../internal/indicator/Indicator.vue'
    import MenuEntry from '../../internal/menu-entry/MenuEntry.vue'
    import MenuRow from '../../internal/menu-row/MenuRow.vue'
    import UIPopover from '../../overlay/popover/Popover.vue'
    import UITooltip from '../../overlay/tooltip/Tooltip.vue'
    import { MENU_DOUBLE_CLICK } from './Menu.const'
    import { useRanges } from './Menu.ranges'
    import recipe from './Menu.theme'
    import { moveItem, resolveGroups, resolveItem } from './Menu.utils'
    import type { Menu as Navigation } from './Menu.types'
    import type { NavigationMenuProps } from '@nuxt/ui'

    const props = withDefaults(defineProps<Omit<Navigation.Props, 'items'> & {
        tree?: Navigation.Tree
        path?: number[]
        listbox?: HTMLElement
        multiple?: boolean
        tablist?: { id: string, content: boolean, focus: number, manual: boolean }
        surface?: HTMLElement
        indicator?: ReturnType<typeof useIndicator>
        sub?: boolean
        floating?: boolean
        content?: NavigationMenuProps['content']
        arrow?: boolean
    }>(), {
        as: 'nav', color: global.defaultVariants.color, loop: true, rovingFocus: true, orientation: 'horizontal', type: 'multiple', labelKey: 'label', valueKey: 'value',
        descriptionKey: 'description', externalIcon: true, portal: true, collapsible: true, unmountOnHide: true,
    })
    const emit = defineEmits<{ drag: [event: Navigation.DragEvent], close: [], back: [], enter: [], leave: [] }>()
    const items = defineModel<Navigation.Item[] | Navigation.Item[][]>('items')
    const selected = defineModel<string>('selected')
    const checked = defineModel<string[]>('checked', { default: () => [] })
    const query = defineModel<string>('searchTerm')
    const model = defineModel<string | string[]>()
    const slots = defineSlots<Navigation.Slots>()
    const { dir, t } = useLocale()
    const id = useId()
    const bus = useDrag()
    let pending: Navigation.DragEvent | undefined
    const indicator = props.indicator ?? useIndicator(!!slots.row || !!slots.listbox)
    const motion = useMotion()
    const active = useIndicator()
    const secondary = useIndicator()
    const ancestor = useTemplateRef<InstanceType<typeof Indicator>>('ancestor')
    const highlight = useTemplateRef<InstanceType<typeof Indicator>>('highlight')
    const checks = useSelection(checked)
    const selection = useSelection(model)
    const typeahead = useTypeahead()
    const root = useTemplateRef<HTMLElement>('root')
    const roving = useRovingFocus(root, '[data-menu]', '[data-slot="item"]:not([aria-disabled="true"])')
    const surfacePopup = useTemplateRef<InstanceType<typeof UIPopover>>('surfacePopup')
    const child = useTemplateRef<{ focus: (last?: boolean) => void, collapse: () => Promise<void> | undefined }>('child')
    const local = useTemplateRef<InstanceType<typeof Indicator>>('drop')
    const state = ref<{
        folding?: boolean
        announcement?: string
        hint?: boolean
        hovered?: number
        anchor?: HTMLElement
        target?: HTMLElement
        branch?: number
        expanded?: boolean
        keyboard?: boolean
    }>({})
    const keys = props.tree?.keys ?? new WeakMap<Navigation.Item, string>()
    let closing: { done: Promise<void>, finish: () => void } | undefined
    let click: ReturnType<typeof setTimeout> | undefined
    let hover: ReturnType<typeof setTimeout> | undefined

    let pointed: HTMLElement | undefined
    let navigating = false
    let press: { item: HTMLElement, x: number, y: number } | undefined
    let release: ReturnType<typeof setTimeout> | undefined

    const methods = {
        capture(event: MouseEvent) {
            clearTimeout(release)
            const item = event.target instanceof Element ? event.target.closest<HTMLElement>('.menu-entry') : null
            press = item && event.detail ? { item, ...resolvePress(item.getBoundingClientRect(), event) } : undefined
            if (press) release = setTimeout(methods.release, MENU_DOUBLE_CLICK + 50)
        },
        release() {
            press = undefined
        },
        origin(item?: HTMLElement | null) {
            return press?.item === item ? press : undefined
        },
        grab() {
            clearTimeout(hover)
            indicator.hide(drop.value, true)
            state.value.hint = undefined
            if (state.value.expanded) methods.collapse()
        },
        canMove(item: Navigation.Item) {
            return sortable.value && !item.disabled && !item.loading && (item.drag?.move ?? permissions.value.move)
        },
        notify(phase: Navigation.DragEvent['phase'], transfer: Navigation.Transfer) {
            const source = pending?.source ?? resolveItem(items.value, transfer.from)
            if (!source || (phase === 'start' && pending)) return false
            const target = phase === 'end' ? pending?.target : resolveItem(items.value, transfer.to)
            if (phase === 'drop') {
                if (resolveItem(items.value, transfer.from) !== source || !sortable.value) return false
                const next = moveItem(items.value, transfer, permissions.value, (item, copy) => {
                    methods.retainKey(item, copy)
                    if (transfer.placement === 'inside' && item === target) tree.expanded.set(copy, true)
                })
                if (!next) return false
                items.value = next
                state.value.announcement = [source, target].map(item => item && methods.resolveText(item, props.labelKey)).join(` ${ transfer.placement } `)
            }
            const event = { ...transfer, phase, source, target, tree: id }
            pending = phase === 'end' ? undefined : event
            bus.emit(event)
            emit('drag', event)
            return true
        },
        resolvePath(item: Navigation.Item) {
            const section = groups.value.findIndex(group => group.includes(item))
            return [...props.path ?? [], section, groups.value[section]?.indexOf(item) ?? -1]
        },
        resolveText(item: Navigation.Item, key: string) {
            return String(key.split('.').reduce<unknown>((value, part) => typeof value === 'object' && value ? Reflect.get(value, part) : undefined, item) ?? '')
        },
        match(item: Navigation.Item) {
            const fields = props.filterFields?.length ? props.filterFields : [props.labelKey]
            return fields.some(field => methods.resolveText(item, field).toLocaleLowerCase().includes(query.value?.trim().toLocaleLowerCase() ?? ''))
        },

        retainKey(item: Navigation.Item, copy: Navigation.Item) {
            keys.set(copy, methods.resolveKey(item))
            const expanded = tree.expanded.get(toRaw(item))
            if (expanded !== undefined) tree.expanded.set(copy, expanded)
        },
        resolveKey(item: Navigation.Item) {
            const key = methods.resolveText(item, props.valueKey)
            if (key) return key
            if (sortable.value) {
                const value = keys.get(toRaw(item)) ?? `${id}-sortable-${++tree.sequence}`
                keys.set(toRaw(item), value)
                return value
            }
            const section = groups.value.findIndex(group => group.includes(item))
            const prefix = groups.value.length > 1 ? `group-${ section }-` : ''
            return `${prefix }item-${ groups.value[section]?.indexOf(item)}`
        },
        resolveCheckbox(item: Navigation.Item) {
            if (!(item.checkbox ?? props.checkbox) || props.tablist || props.collapsed || item.type === 'checkbox') return
            const key = methods.resolveChoice(item)
            return {
                checkbox: true, checked: checks.includes(key),
                'onUpdate:checked': () => checks.toggle(key, true, true),
            }
        },
        resolveChoice(item: Navigation.Item) {
            return methods.resolveText(item, props.valueKey) || methods.resolveText(item, props.labelKey) || methods.resolveKey(item)
        },
        hasChildren(item: Navigation.Item) {
            return !!item.children?.length || !!slots[`${item.slot ?? 'item' }-content`]
        },
        separates(item: Navigation.Item) {
            return !compact.value && !props.floating && (methods.hasChildren(item) || !!item.node?.toggle)
        },
        isSelected(item: Navigation.Item) {
            if (item.node || props.tablist || props.floating || selected.value === undefined) return item.active
            return selected.value === methods.resolveChoice(item)
        },
        hasActiveChild(item: Navigation.Item): boolean {
            return resolveGroups(item.children).some(group => group.some(child => methods.isSelected(child) === true || methods.hasActiveChild(child)))
        },
        resolveAppearance(item: Navigation.Item) {
            if (!methods.isSelected(item) && !methods.isOpen(item) && methods.hasActiveChild(item)) {
                return { color: item.color ?? props.color, variant: 'soft', 'data-secondary-active': true } as const
            }
            return { color: item.color ?? 'neutral', variant: item.variant ?? (props.variant === 'link' ? 'link' : 'ghost') } as const
        },
        isOpen(item: Navigation.Item) {
            if (item.node?.toggle) return item.open
            if (!methods.hasChildren(item)) return undefined
            if (!inline.value) return !!state.value.expanded && branch.value === item
            const key = methods.resolveKey(item)
            if (item.open !== undefined) return item.open
            return selection.includes(key)
        },
        toggle(item: Navigation.Item) {
            if (item.node?.toggle) return item.node.toggle()
            selection.toggle(methods.resolveKey(item), props.type !== 'single', props.collapsible, methods.isOpen(item))
        },
        resolveControls(item: Navigation.Item, section: number, index: number) {
            if (props.tablist?.content) return `${props.tablist.id}-panel-${index}`
            if (inline.value && methods.hasChildren(item)) return `${id}-branch-${section}-${index}`
        },
        resolveRole(item: Navigation.Item) {
            if (item.node) return 'treeitem'
            if (props.tablist) return 'tab'
            if (item.type === 'checkbox') return 'menuitemcheckbox'
            return props.floating ? 'menuitem' : undefined
        },
        resolveDisclosureColor(item: Navigation.Item) {
            const { color, variant } = methods.isSelected(item)
                ? { color: props.color, variant: props.variant ?? 'soft' }
                : methods.resolveAppearance(item)
            if (variant === 'outline' || variant === 'link' || variant === 'ghost') return global.foreground[color]
            if (color === 'neutral') return variant === 'solid' ? 'text-ivory dark:text-soot' : global.foreground.neutral
            return 'text-soot'
        },
        resolveTrailing(item: Navigation.Item) {
            if (item.trailingIcon) return item.trailingIcon
            if (!methods.hasChildren(item) && !item.node?.toggle) return props.checkedIcon ?? 'check'
            if (props.trailingIcon) return props.trailingIcon
            if (horizontal.value || inline.value || state.value.folding) return 'chevron-down'
            return dir.value === 'rtl' ? 'chevron-left' : 'chevron-right'
        },
        hasTrailing(item: Navigation.Item) {
            return (!methods.separates(item) && (methods.hasChildren(item) || !!item.checked || !!item.trailingIcon))
                || !!slots[`${item.slot ?? 'item'}-trailing`]
        },
        navigateList(event: KeyboardEvent) {
            const list = props.listbox
            if (!list || !(event.target instanceof Element)) return
            const panel = list.closest('.overlay-popup')
            if (!panel?.contains(event.target) && !list.ownerDocument.getElementById(event.target.getAttribute('aria-controls') ?? '')?.contains(list)) return
            navigating = ['ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(event.key)
            pointed = undefined
            if (!navigating) indicator.hide(drop.value)
        },
        point(event: PointerEvent) {
            if (event.pointerType === 'touch') return
            const row = event.target instanceof Element ? event.target.closest<HTMLElement>('[role="option"]:not([aria-disabled="true"])') : null
            if (!row) return
            if (pointed === row && !navigating) return
            navigating = false
            pointed = row
            indicator.follow(drop.value, row, horizontal.value, event)
            playIcons(row)
        },
        unpoint() {
            pointed = undefined
            if (!navigating) indicator.hide(drop.value)
        },
        highlight(payload?: { ref: HTMLElement }) {
            if (navigating) methods.preview(payload)
        },
        preview(payload?: { ref: HTMLElement }) {
            navigating = !!payload
            pointed = undefined
            if (!payload) return indicator.hide(drop.value)
            indicator.follow(drop.value, payload.ref, horizontal.value)
            playIcons(payload.ref)
        },
        follow(item: Navigation.Item, event: Event, hold = false) {
            if (!(event.currentTarget instanceof HTMLElement) || item.disabled || props.disabled) return
            const target = event.currentTarget
            indicator.follow(drop.value, target, horizontal.value, event)
            if (hold && state.value.hint && !state.value.expanded) return
            state.value.hovered = rows.value.indexOf(item)
            state.value.target = target
            state.value.hint = (!!tip.value && !methods.hasChildren(item)) || undefined
        },
        blur(event: FocusEvent) {
            if (event.relatedTarget instanceof Node && root.value?.contains(event.relatedTarget)) return
            state.value.hint = undefined
            if (!props.surface && !root.value?.matches(':hover')) indicator.hide(drop.value)
        },
        cancel() {
            clearTimeout(hover)
            emit('enter')
        },
        leave() {
            clearTimeout(hover)
            state.value.hint = undefined
            if (!props.surface) indicator.hide(drop.value)
            if (slots.row) return
            if (!props.disablePointerLeaveClose && !state.value.keyboard && popup.value.mode !== 'click' && popup.value.dismissible !== false) hover = setTimeout(methods.collapse, popup.value.closeDelay ?? 180)
            emit('leave')
        },
        close() {
            methods.collapse()
            emit('close')
        },
        finish() {
            closing?.finish()
            closing = undefined
        },
        collapse(restore = false) {
            clearTimeout(hover)
            if (state.value.expanded && surfacePopup.value && !closing) {
                const { promise, resolve } = Promise.withResolvers<void>()
                closing = { done: promise, finish: resolve }
            }
            if (horizontal.value && state.value.expanded) model.value = ''
            state.value.expanded = undefined
            state.value.keyboard = undefined
            if (restore) state.value.anchor?.focus({ preventScroll: true })
            return closing?.done
        },
        expand(item: Navigation.Item, anchor: HTMLElement, keyboard: boolean) {
            clearTimeout(hover)
            if (!methods.hasChildren(item) || item.disabled || props.disabled || !anchor.isConnected) return
            methods.finish()
            if (state.value.expanded && state.value.anchor === anchor && keyboard) child.value?.focus()
            state.value.hint = undefined
            state.value.anchor = anchor
            state.value.branch = rows.value.indexOf(item)
            state.value.keyboard = keyboard || undefined
            state.value.expanded = true
            if (horizontal.value) model.value = methods.resolveKey(item)
        },
        resolvePlacement(): NonNullable<import('@nuxt/ui').DropdownMenuProps['content']> {
            const side = dir.value === 'rtl' ? 'left' : 'right'
            return {
                side: horizontal.value ? 'bottom' : side,
                align: horizontal.value ? props.viewport?.align ?? 'center' : 'start',
                sideOffset: props.floating ? 13 : 8,
                alignOffset: props.floating ? -5 : 0,
                ...popup.value.content,
                ...branch.value?.content,
                reference: state.value.anchor?.nextElementSibling?.hasAttribute('data-disclosure')
                    ? state.value.anchor.parentElement ?? state.value.anchor
                    : state.value.anchor,
            }
        },
        resolvePopover(item?: Navigation.Item) {
            const base = typeof props.popover === 'object' ? props.popover : {}
            const local = typeof item?.popover === 'object' ? item.popover : {}
            return { ...base, ...local, content: { ...base.content, ...local.content } }
        },
        hover(item: Navigation.Item, event: PointerEvent) {
            if (event.pointerType === 'touch' || !(event.currentTarget instanceof HTMLElement)) return
            methods.cancel()
            const options = methods.resolvePopover(item)
            const automatic = !inline.value && !props.disableHoverTrigger && options.mode !== 'click'
            methods.follow(item, event, automatic && !item.loading && methods.hasChildren(item))
            if (item.disabled || item.loading || props.disabled) return
            playIcons(event.currentTarget.querySelector('[data-slot="item"]') ?? event.currentTarget, '[data-ui-motion]:not([data-ui-loader], [data-slot="itemTrailingIcon"])')
            if (!automatic) return
            const delay = state.value.expanded ? props.skipDelayDuration ?? 85 : options.openDelay ?? props.delayDuration
            const anchor = event.currentTarget.querySelector<HTMLElement>('[data-slot="item"]') ?? event.currentTarget
            if (methods.hasChildren(item)) hover = setTimeout(methods.expand, delay ?? 130, item, anchor, false)
            else hover = setTimeout(methods.collapse, delay ?? 130)
        },
        disclose(item: Navigation.Item, event: MouseEvent) {
            if (item.disabled || item.loading || props.disabled || (props.disableClickTrigger && event.detail)) return
            if (!(event.currentTarget instanceof HTMLElement)) return
            const control = event.currentTarget.closest('[data-slot="item"]') ?? event.currentTarget.previousElementSibling
            if (!(control instanceof HTMLElement)) return
            event.preventDefault()
            clearTimeout(hover)
            if (item.node) control.focus({ preventScroll: true })
            if (inline.value) methods.toggle(item)
            else if (methods.isOpen(item) && (event.detail || event.currentTarget === document.activeElement)) methods.collapse()
            else methods.expand(item, control, event.detail === 0)
        },
        cancelSelection() {
            clearTimeout(click)
            click = undefined
        },
        navigateBranch(event: KeyboardEvent) {
            if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return
            const target = event.target
            if (!(target instanceof HTMLElement) || !target.matches('[data-slot="item"]')) return
            const disclosure = target.nextElementSibling
            if (!(disclosure instanceof HTMLButtonElement) || !disclosure.hasAttribute('data-disclosure')) return
            const open = disclosure.ariaExpanded === 'true'
            const forward = dir.value === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
            const backward = dir.value === 'rtl' ? 'ArrowRight' : 'ArrowLeft'
            if (horizontal.value ? event.key !== 'ArrowDown' : event.key !== (open ? backward : forward)) return
            event.preventDefault()
            disclosure.click()
        },
        select(item: Navigation.Item, event: MouseEvent) {
            if (item.disabled || item.loading || props.disabled || event.defaultPrevented) return
            if (!methods.separates(item) && methods.hasChildren(item) && (item.type !== 'link' || !item.to)) {
                return methods.disclose(item, event)
            }
            if (methods.separates(item) && event.detail && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                const control = event.currentTarget
                if (!(control instanceof HTMLElement)) return
                if (event.detail > 1) {
                    event.preventDefault()
                    if (event.detail % 2 === 0) methods.disclose(item, event)
                    return
                }
                if (control instanceof HTMLAnchorElement) event.preventDefault()
                click = setTimeout(methods.commit, MENU_DOUBLE_CLICK, item, event, control)
                return
            }
            methods.commit(item, event)
        },
        commit(item: Navigation.Item, event: MouseEvent, control?: HTMLElement) {
            if (control && (!control.isConnected || control.closest('[inert]') || control.matches(':disabled, [aria-disabled="true"]'))) return
            if (control instanceof HTMLAnchorElement) return control.click()
            if (item.node) {
                checks.toggle(methods.resolveChoice(item), true, true)
                return
            }
            const selection = new CustomEvent('select', { cancelable: true, detail: { originalEvent: event } })
            item.onSelect?.(selection)
            if (item.type === 'checkbox') item.onUpdateChecked?.(!item.checked)
            if (selection.defaultPrevented) event.preventDefault()
            else {
                if (!props.floating && !props.tablist && !item.onSelect && !item.to && !item.href) selected.value = methods.resolveChoice(item)
                else if (!props.floating && !props.tablist) selected.value = undefined
                if (!methods.separates(item)) methods.close()
            }
        },
        navigate(event: KeyboardEvent) {
            if (!props.rovingFocus || slots.row || event.defaultPrevented || event.isComposing || event.metaKey || event.ctrlKey || event.altKey) return
            const target = event.target
            if (!(target instanceof HTMLElement) || target.closest('[data-menu]') !== root.value) return
            if (target.matches('[role="checkbox"], [data-disclosure]')) return
            if (props.tablist && horizontal.value && ['ArrowDown', 'ArrowUp'].includes(event.key)) return
            const input = target instanceof HTMLInputElement
            const controls = roving.getControls()
            const index = controls.indexOf(target)
            const forward = dir.value === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
            const backward = dir.value === 'rtl' ? 'ArrowRight' : 'ArrowLeft'
            let next: HTMLElement | undefined
            if (event.key === 'Escape' && state.value.expanded) methods.collapse(true)
            else if (horizontal.value && event.key === forward) next = roving.step(controls, index, 1, props.loop)
            else if (horizontal.value && event.key === backward) next = roving.step(controls, index, -1, props.loop)
            else if (horizontal.value && event.key === 'ArrowDown' && target.hasAttribute('aria-haspopup')) target.click()
            else if (event.key === 'ArrowDown') next = roving.step(controls, index, 1, props.loop)
            else if (event.key === 'ArrowUp') next = roving.step(controls, index, -1, props.loop)
            else if (input && event.key === 'Enter') controls[0]?.click()
            else if (input) return
            else if (event.key === 'Home') next = controls[0]
            else if (event.key === 'End') next = controls.at(-1)
            else if (event.key === forward && target.hasAttribute('aria-haspopup')) target.click()
            else if (event.key === backward && props.sub) emit('back')
            else if ((event.key === ' ' || event.key === 'Enter') && index >= 0) target.click()
            else if (event.key.length === 1) next = typeahead.find(controls, index, event.key)
            else return
            event.preventDefault()
            event.stopPropagation()
            if (next) {
                if (horizontal.value && state.value.expanded && next.hasAttribute('aria-haspopup')) {
                    const item = rows.value[Number(next.dataset.branch)]
                    if (item) methods.expand(item, next, false)
                }
                else methods.collapse()
                next.focus()
                if (props.tablist && !props.tablist.manual) next.click()
            }
        },
    }


    const ranges = useRanges(methods.origin)
    const permissions = computed<Navigation.Drag>(() => ({
        move: props.drag?.move ?? props.sortable,
        into: !slots.row && !props.tablist && props.drag?.into,
    }))
    const tree: Navigation.Tree = props.tree ?? { id, keys, expanded: new WeakMap(), sequence: 0, notify: methods.notify }
    const sortable = computed<boolean>(() => !props.disabled && !(props.filter && query.value?.trim())
        && (!!props.tree || !!permissions.value.move || !!permissions.value.into || rows.value.some(item => !!item.drag?.move || !!item.drag?.into)))
    const drop = computed<HTMLElement | null>(() => props.surface ?? local.value?.surface ?? null)
    const horizontal = computed<boolean>(() => props.orientation === 'horizontal')
    const compact = computed<boolean>(() => !!props.collapsed && !state.value.folding)
    const inline = computed<boolean>(() => !horizontal.value && !props.floating && !props.collapsed)
    const styles = computed<ReturnType<typeof recipe>>(() => recipe({
        size: props.size, horizontal: horizontal.value, collapsed: compact.value,
    }))
    const groups = computed<Navigation.Item[][]>(() => {
        const rows = resolveGroups(items.value)
        if (!props.filter || !query.value?.trim()) return rows
        return rows.map(group => group.filter(item => item.type === 'label' || item.type === 'separator' || methods.match(item)))
            .filter(group => group.some(item => item.type !== 'label' && item.type !== 'separator'))
    })

    const rows = computed<Navigation.Item[]>(() => groups.value.flat())
    const branch = computed<Navigation.Item | undefined>(() => state.value.branch === undefined ? undefined : rows.value[state.value.branch])

    const inherited = computed<Navigation.Props>(() => ({ drag: { into: permissions.value.into }, ...pick(props, [
        'size', 'color', 'variant', 'disabled', 'checkbox', 'type', 'collapsible', 'unmountOnHide',
        'labelKey', 'valueKey', 'descriptionKey', 'checkedIcon', 'loadingIcon', 'externalIcon', 'trailingIcon',
        'tooltip', 'popover', 'portal', 'delayDuration', 'skipDelayDuration',
        'disableHoverTrigger', 'disableClickTrigger', 'disablePointerLeaveClose',
    ]) }))
    // Width and grid classes belong to one level, never to the descendant tree.
    const children = computed<Navigation.Props['theme']>(() => props.theme && omit(props.theme, [
        'root', 'list', 'viewport', 'group', 'content', 'childList',
    ]))
    const current = computed<Navigation.Item | undefined>(() => state.value.hovered === undefined ? undefined : rows.value[state.value.hovered])
    const tip = computed<Navigation.Item['tooltip']>(() => current.value?.tooltip ?? (props.collapsed && props.tooltip))
    const popup = computed<ReturnType<typeof methods.resolvePopover>>(() => methods.resolvePopover(branch.value))
    let expandedWidth = 0
    let interrupted: { width: number, opacity: string, filter: string } | undefined
    watch(() => props.collapsed, async (closed, _, cleanup) => {
        const menu = root.value
        if (!menu || horizontal.value || props.floating || slots.row) return
        indicator.hide(drop.value, true)
        if (state.value.expanded) methods.collapse()
        if (motion.reduced.value) return
        const group = menu.querySelector<HTMLElement>('.menu-group')
        const item = group?.querySelector<HTMLElement>('[data-slot="item"]')
        if (!group || !item) return
        const from = interrupted
        interrupted = undefined
        // Switching from a popup trigger to a split button replaces the branch element.
        const parents = Array.from(menu.querySelectorAll<HTMLElement>('[data-secondary-active][data-branch]'))
            .filter(row => row.closest('[data-menu]') === menu)
            .map(row => ({ branch: row.dataset.branch, backgroundColor: getComputedStyle(row).backgroundColor }))
        const start = from?.width ?? menu.getBoundingClientRect().width
        if (closed && !from) expandedWidth = start
        const padding = getComputedStyle(group)
        const square = parseFloat(getComputedStyle(item).minHeight) || item.offsetHeight
        const rail = square + parseFloat(padding.paddingLeft) + parseFloat(padding.paddingRight)
        const animations: Animation[] = []
        let cancelled = false
        cleanup(() => {
            cancelled = true
            if (menu.hasAttribute('data-folding')) {
                const label = menu.querySelector('.menu-caption')
                const { opacity, filter } = getComputedStyle(label ?? item)
                interrupted = { width: menu.getBoundingClientRect().width, opacity, filter }
            }
            for (const animation of animations) animation.cancel()
            state.value.folding = undefined
            delete menu.dataset.folding
        })
        state.value.folding = closed ? true : undefined
        menu.dataset.folding = ''
        await nextTick()
        if (cancelled) return
        const natural = menu.offsetWidth > rail ? menu.offsetWidth : expandedWidth
        const width = closed ? rail : natural
        const timing = BLUR.resolveTiming(menu)
        const geometry = { delay: closed && !from ? timing.duration * 0.65 : 0, fill: 'both' } as const
        const resize = motion.animate(menu, [{ width: `${start}px` }, { width: width ? `${width}px` : '100%' }], geometry)
        if (resize) animations.push(resize)
        for (const glyph of menu.querySelectorAll<HTMLElement>('[data-slot="leadingIcon"], [data-slot="leadingAvatar"]')) {
            if (glyph.closest('[data-menu]') !== menu) continue
            const button = glyph.closest<HTMLElement>('[data-slot="item"]')
            if (!button) continue
            const rect = glyph.getBoundingClientRect()
            const bounds = button.getBoundingClientRect()
            const center = dir.value === 'rtl' ? bounds.right - square / 2 : bounds.left + square / 2
            const shift = { translate: `${center - rect.left - rect.width / 2}px` }
            const rest = { translate: '0px' }
            const move = motion.animate(glyph, closed ? [rest, shift] : [shift, rest], geometry)
            if (move) animations.push(move)
        }
        for (const { branch, backgroundColor } of parents) {
            const row = Array.from(menu.querySelectorAll<HTMLElement>('[data-branch]'))
                .find(item => item.dataset.branch === branch && item.closest('[data-menu]') === menu)
            if (!row || row.hasAttribute('data-secondary-active')) continue
            const fade = motion.animate(row, [{ backgroundColor, offset: 0 }, {}], timing)
            if (fade) animations.push(fade)
        }
        const initial = closed ? BLUR.visible : BLUR.enter
        for (const part of menu.querySelectorAll<HTMLElement>('.menu-caption, [data-disclosure], [data-slot="badge"], .menu-accessory')) {
            if (part.closest('[data-menu]') !== menu) continue
            const animation = motion.animate(part, [from ? { opacity: from.opacity, filter: from.filter } : initial, closed ? BLUR.leave : BLUR.visible], {
                ...timing, delay: closed || from ? 0 : motion.duration - timing.duration, fill: 'both',
            })
            if (animation) animations.push(animation)
        }
        await Promise.allSettled(animations.map(animation => animation.finished))
        if (cancelled) return
        state.value.folding = undefined
        await nextTick()
        if (cancelled) return
        delete menu.dataset.folding
        for (const animation of animations) animation.cancel()
    })
    if (model.value === undefined) {
        const presets = rows.value.filter(item => item.open ?? tree.expanded.get(toRaw(item)) ?? item.defaultOpen).map(methods.resolveKey)
        if (props.defaultValue !== undefined) model.value = props.defaultValue
        else if (presets.length) model.value = inline.value && props.type === 'multiple' ? presets : presets[0]
    }
    // A branch can move between independent selection models without losing its disclosure state.
    watch(rows, (next, previous) => {
        if (!inline.value || !sortable.value) return
        const present = new Set(next.map(methods.resolveKey))
        const removed = previous.filter(item => !present.has(methods.resolveKey(item)))
        const added = next.filter(item => !previous.includes(item) && tree.expanded.get(toRaw(item)))
        for (const item of removed) {
            const key = methods.resolveKey(item)
            if (selection.includes(key)) selection.toggle(key, props.type !== 'single', true)
        }
        for (const item of added) {
            const key = methods.resolveKey(item)
            if (!selection.includes(key)) selection.toggle(key, props.type !== 'single', true)
        }
    })
    watch(model, () => {
        if (!inline.value || !sortable.value) return
        for (const item of rows.value) {
            if (methods.hasChildren(item)) tree.expanded.set(toRaw(item), !!methods.isOpen(item))
        }
    }, { immediate: true })
    watch([model, root], () => {
        if (inline.value || !root.value) return
        const item = rows.value.find(row => methods.resolveKey(row) === model.value)
        const target = item && root.value.querySelector<HTMLElement>(`[data-branch="${rows.value.indexOf(item)}"]`)
        if (item && target && (!state.value.expanded || state.value.anchor !== target)) methods.expand(item, target, false)
        else if (!item && horizontal.value && state.value.expanded) methods.collapse()
    }, { flush: 'post' })
    // Inline branches share the viewport. Link also resolves active routes independently of items.
    watch([highlight, ancestor, () => props.listbox], ([current, parent, list], _, cleanup) => {
        const viewport = list ?? (current?.surface ?? parent?.surface)?.parentElement
        if (!viewport) return
        const selector = '[data-slot="item"].menu-current:not([inert] *)'
        let selected = Array.from(viewport.querySelectorAll<HTMLElement>(selector))
        let multiple = props.multiple === true || selected.length > 1
        if (multiple) {
            viewport.dataset.ranges = ''
            ranges.update(viewport, selected, false)
        }
        const resize = new ResizeObserver(() => {
            if (multiple) ranges.update(viewport, selected, false)
        })
        resize.observe(viewport)
        for (const group of viewport.querySelectorAll('.menu-group')) resize.observe(group)
        const layers = [
            { surface: current?.surface, indicator: active, selector: '.menu-current' },
            { surface: parent?.surface, indicator: secondary, selector: '[data-secondary-active]' },
        ].map(layer => ({
            ...layer, selector: `[data-slot="item"]${layer.selector}:not([inert] *)`,
        })).map(layer => ({ ...layer, previous: viewport.querySelector<HTMLElement>(layer.selector) }))
        for (const layer of layers) {
            if (layer.previous) layer.indicator.remember(layer.previous)
        }
        const entries = list ? '[role="option"]' : '.menu-entry'
        const syncDisabled = () => {
            if (!list) return
            for (const row of list.querySelectorAll('[role="option"][data-disabled], [role="option"][aria-disabled="true"]')) {
                row.setAttribute('aria-disabled', String(row.hasAttribute('data-disabled')))
            }
        }
        syncDisabled()
        let labels = Array.from(viewport.querySelectorAll(entries), row => row.textContent)
        const observer = new MutationObserver(records => {
            if (records.some(record => record.addedNodes.length || record.attributeName === 'data-disabled')) syncDisabled()
            if (records.some(record => record.type !== 'attributes')) {
                const options = Array.from(viewport.querySelectorAll(entries))
                if (!viewport.closest('[data-folding]') && options.length !== labels.length && !prefersReducedMotion() && !sortable.value) {
                    const previous = new Set(labels)
                    for (const row of options) {
                        if (!previous.has(row.textContent) && !row.closest('[data-menu-transition]')) row.animate([BLUR.enter, BLUR.visible], BLUR.resolveTiming(row))
                    }
                }
                labels = options.map(row => row.textContent)
            }
            const wasMultiple = multiple
            selected = Array.from(viewport.querySelectorAll<HTMLElement>(selector))
            multiple = props.multiple === true || selected.length > 1 || (multiple && selected.length > 0)
            if (multiple || wasMultiple) {
                viewport.dataset.ranges = ''
                ranges.update(viewport, selected, true)
            }
            for (const layer of layers) {
                if (!layer.surface) continue
                const target = viewport.querySelector<HTMLElement>(layer.selector)
                if (target === layer.previous) continue
                if (!viewport.closest('[data-folding]') && (layer.indicator !== active || (!multiple && !wasMultiple))) {
                    layer.indicator.transfer(layer.surface, layer.previous, target, horizontal.value, methods.origin(target ?? layer.previous))
                }
                layer.previous = target
            }
        })
        if (list) {
            list.addEventListener('pointermove', methods.point)
            list.addEventListener('pointerleave', methods.unpoint)
            list.ownerDocument.addEventListener('keydown', methods.navigateList, true)
        }
        viewport.addEventListener('click', methods.capture, true)
        observer.observe(viewport, { subtree: true, childList: true, characterData: true, attributeFilter: ['class', 'inert', 'data-secondary-active', 'data-disabled'] })
        cleanup(() => {
            observer.disconnect()
            if (list) {
                list.removeEventListener('pointermove', methods.point)
                list.removeEventListener('pointerleave', methods.unpoint)
                list.ownerDocument.removeEventListener('keydown', methods.navigateList, true)
                navigating = false
                pointed = undefined
                indicator.hide(drop.value, true)
            }
            viewport.removeEventListener('click', methods.capture, true)
            clearTimeout(release)
            methods.release()
            resize.disconnect()
            ranges.reset()
            delete viewport.dataset.ranges
        })
    }, { flush: 'post' })
    watch(query, () => {
        methods.collapse()
        state.value.hint = undefined
    })
    watch(child, value => {
        if (!value) methods.finish()
    })
    onScopeDispose(() => {
        methods.finish()
        clearTimeout(hover)
        clearTimeout(click)
    })
    defineExpose({ preview: methods.preview, settle: active.settle, focus: roving.focus, collapse: methods.collapse })
</script>

<template>
    <template v-if="slots.listbox">
        <slot name="listbox" :ui="styles" :highlight="methods.highlight" :entry="MenuEntry" />
        <Teleport v-if="listbox" :to="listbox">
            <Indicator ref="drop" :class="styles.drop({ class: theme?.surface })" />
            <Indicator v-if="!multiple" ref="highlight" :class="styles.selection()" />
        </Teleport>
    </template>
    <component
        v-else
        :is="floating ? 'div' : as"
        ref="root"
        data-menu
        :role="tablist ? 'tablist' : undefined"
        :aria-orientation="tablist ? orientation : undefined"
        :data-orientation="orientation"
        :data-collapsed="collapsed"
        tabindex="-1"
        :class="styles.root({ class: theme?.root })"
        @click.capture="methods.cancelSelection"
        @keydown.capture="methods.navigateBranch"
        @keydown="methods.navigate"
        @pointerleave="methods.leave"
        @focusout="methods.blur"
    >
        <span v-if="sortable" class="sr-only" role="status">{{ state.announcement }}</span>
        <slot name="list-leading" />
        <div v-if="filter" :class="styles.input()">
            <UIField
                v-model="query"
                :aria-label="t('dropdownMenu.search')" :placeholder="t('dropdownMenu.search')"
                :size="size"
                v-bind="typeof filter === 'object' ? filter : {}"
                type="search"
            />
        </div>
        <slot name="content-top" :sub="sub" />

        <div :role="floating ? 'menu' : undefined" :class="styles.viewport({ class: theme?.viewport })">
            <Indicator v-if="!surface && variant !== 'link'" ref="drop" :class="styles.drop({ class: theme?.surface })" />
            <Indicator v-if="!surface && !slots.row && !tablist" ref="ancestor" :class="styles.selection()" />
            <Indicator v-if="!surface && !slots.row && variant !== 'link' && variant !== 'ghost'" ref="highlight" :class="styles.selection()" />
            <template v-for="(group, section) in groups" :key="section">
                <UISeparator v-if="section && !horizontal" />
                <div :role="tablist ? 'presentation' : 'group'" :class="styles.group({ class: [theme?.list, theme?.group] })">
                    <template v-for="(item, index) in group" :key="methods.resolveKey(item)">
                        <MenuRow
                            :enabled="sortable" :structural="item.type === 'label' || item.type === 'separator'" :index="index" :horizontal="horizontal"
                            :disabled="!!item.disabled || !!item.loading || item.type === 'label' || item.type === 'separator'"
                            v-bind="sortable ? { 'data-sort-key': methods.resolveKey(item) } : {}" :tree="tree" :path="[...path ?? [], section, index]"
                            :accept="item.drag?.into ?? permissions.into" @grab="methods.grab"
                        >
                            <slot v-if="slots.row" name="row" :choice="methods.resolveCheckbox(item)" :item="item" :index="index" :movable="methods.canMove(item)" :follow="(event: Event) => methods.follow(item, event)" :leave="methods.leave" />
                            <UISeparator v-else-if="item.type === 'separator'" :orientation="horizontal ? 'vertical' : 'horizontal'" :class="styles.separator({ class: [theme?.separator, item.ui?.separator, item.class] })" />
                            <div v-else-if="item.type === 'label'" v-show="!collapsed && !horizontal" :class="styles.label({ class: [theme?.label, item.ui?.label] })">{{ methods.resolveText(item, labelKey) }}</div>
                            <MenuEntry
                                v-else
                                v-bind="{ ...pickLinkProps({ ...item, type: undefined }), ...methods.resolveAppearance(item), ...methods.resolveCheckbox(item) }"
                                :active="methods.isSelected(item)"
                                :data-sort-control="methods.canMove(item) || undefined"
                                :draggable="sortable ? false : undefined"
                                :aria-keyshortcuts="methods.canMove(item) ? (horizontal ? 'Alt+ArrowLeft Alt+ArrowRight' : 'Alt+ArrowUp Alt+ArrowDown') : undefined"
                                :id="tablist ? `${tablist.id}-tab-${index}` : undefined"
                                :role="methods.resolveRole(item)"
                                :aria-pressed="!item.node && !tablist && !floating && !item.to && !item.href ? !!methods.isSelected(item) : undefined"
                                :aria-selected="tablist || item.node ? !!item.active : undefined"
                                :aria-level="item.node?.level"
                                :aria-posinset="item.node?.position"
                                :aria-setsize="item.node?.count"
                                :data-node="item.node && item.value"
                                :tabindex="tablist ? Number(tablist.focus === index) - 1 : item.node?.tabIndex ?? item.tabIndex"
                                :aria-label="item['aria-label'] ?? (collapsed ? methods.resolveText(item, labelKey) : undefined)"
                                :aria-checked="item.type === 'checkbox' ? !!item.checked : undefined"
                                :data-branch="methods.hasChildren(item) ? rows.indexOf(item) : undefined"
                                :aria-haspopup="methods.hasChildren(item) && !inline ? 'menu' : undefined"
                                :aria-expanded="item.node ? item.open : methods.isOpen(item)"
                                :aria-controls="methods.resolveControls(item, section, index)"
                                :disabled="disabled || item.disabled"
                                :loading="item.loading"
                                :size="size ?? 'sm'"
                                :square="compact && !theme?.linkLabel && !theme?.itemLabel ? true : undefined"
                                :item="item" :styles="styles" :menu-theme="theme"
                                :label-key="labelKey" :description-key="descriptionKey"
                                :split="methods.separates(item)" :collapsed="compact"
                                :branch="methods.hasChildren(item)" :expanded="methods.isOpen(item)"
                                :custom-trailing="!!slots[(item.slot ?? 'item') + '-trailing']"
                                :custom="!!slots[item.slot ?? 'item']"
                                :active-color="item.activeColor ?? color"
                                :active-variant="item.activeVariant ?? (variant === 'pill' ? 'soft' : variant ?? 'soft')"
                                :loading-icon="loadingIcon ? resolveIconName(loadingIcon) : undefined"
                                @focus="methods.follow(item, $event)"
                                @pointerenter="methods.hover(item, $event)"
                                @pointerleave="indicator.hide(drop)"
                                @click="methods.select(item, $event)"
                            >
                                <template v-if="methods.separates(item)" #action>
                                    <UIIcon
                                        data-disclosure
                                        :name="resolveIconName(methods.resolveTrailing(item))"
                                        :label="methods.resolveText(item, labelKey)"
                                        size="1em"
                                        :theme="{
                                            base: styles.disclosure({ size: size ?? 'sm', class: methods.resolveDisclosureColor(item) }),
                                            glyph: styles.itemTrailingIcon({ expanded: methods.isOpen(item), class: [theme?.linkTrailingIcon, item.ui?.linkTrailingIcon, theme?.itemTrailingIcon, item.ui?.itemTrailingIcon] }),
                                        }"
                                        :tabindex="item.node ? -1 : undefined"
                                        :aria-expanded="methods.isOpen(item)"
                                        :aria-controls="methods.resolveControls(item, section, index)"
                                        :disabled="disabled || item.disabled || !!item.loading"
                                        @click="methods.disclose(item, $event)"
                                    />
                                </template>
                                <template v-if="!slots[item.slot ?? 'item'] && slots[(item.slot ?? 'item') + '-leading']" #leading="{ active }">
                                    <slot :name="(item.slot ?? 'item') + '-leading'" v-bind="{ item, active, index, ui: styles }" />
                                </template>
                                <template v-if="slots[item.slot ?? 'item']" #default="{ active }">
                                    <slot :name="item.slot ?? 'item'" v-bind="{ item, active, index, ui: styles }" />
                                </template>
                                <template v-if="slots[(item.slot ?? 'item') + '-label']" #label="{ active }">
                                    <slot :name="(item.slot ?? 'item') + '-label'" v-bind="{ item, active, index }" />
                                </template>
                                <template v-if="externalIcon && item.target === '_blank'" #external>
                                    <UIIcon :name="resolveIconName(typeof externalIcon === 'string' ? externalIcon : 'arrow-up-right')" size="1em" :class="styles.itemLabelExternalIcon({ class: [theme?.itemLabelExternalIcon, item.ui?.itemLabelExternalIcon] })" />
                                </template>
                                <template v-if="slots[(item.slot ?? 'item') + '-description']" #description="{ active }">
                                    <slot :name="(item.slot ?? 'item') + '-description'" v-bind="{ item, active, index }" />
                                </template>
                                <template v-if="!slots[item.slot ?? 'item'] && methods.hasTrailing(item)" #trailing="{ active, icons }">
                                    <span :class="styles.itemTrailing({ class: [theme?.linkTrailing, item.ui?.linkTrailing, theme?.itemTrailing, item.ui?.itemTrailing] })">
                                        <slot :name="(item.slot ?? 'item') + '-trailing'" v-bind="{ item, active, index, ui: styles }">
                                            <ControlContent
                                                :items="icons" slot-name="trailingIcon"
                                                :icon-class="styles.itemTrailingIcon({ class: [theme?.itemTrailingIcon, item.ui?.itemTrailingIcon] })"
                                            />
                                            <UIIcon
                                                v-if="!methods.separates(item) && (methods.hasChildren(item) || item.checked || item.trailingIcon)"
                                                :name="resolveIconName(methods.resolveTrailing(item))"
                                                size="1em"
                                                data-slot="itemTrailingIcon"
                                                :class="styles.itemTrailingIcon({ expanded: item.node ? item.open : (inline || horizontal) && methods.isOpen(item), class: [theme?.linkTrailingIcon, item.ui?.linkTrailingIcon, theme?.itemTrailingIcon, item.ui?.itemTrailingIcon] })"
                                            />
                                        </slot>
                                    </span>
                                </template>
                            </MenuEntry>
                            <UICollapsible
                                v-if="!slots.row && !horizontal && !floating && methods.hasChildren(item)"
                                :content-id="`${id}-branch-${section}-${index}`"
                                :open="inline && methods.isOpen(item)"
                                :unmount-on-hide="unmountOnHide"
                                :class="styles.childList({ class: [theme?.childList, item.ui?.childList] })"
                            >
                                <template #content>
                                    <div :class="styles.branch()">
                                        <UISeparator decorative orientation="vertical" :class="styles.guide()" />
                                        <slot :name="(item.slot || 'item') + '-content'" v-bind="{ item, index, active: !!item.active, ui: styles, close: undefined }">
                                            <Menu
                                                v-model:selected="selected"
                                                v-model:checked="checked"
                                                :surface="drop ?? undefined" :indicator="indicator"
                                                :items="item.children"
                                                :tree="sortable ? tree : undefined" :path="[...path ?? [], section, index]"
                                                v-bind="inherited"
                                                :theme="children"
                                                orientation="vertical"
                                                as="div"
                                            >
                                                <template v-for="name in Object.keys(slots).filter(key => key.startsWith('item'))" #[name]="scope">
                                                    <slot :name="name" v-bind="scope" />
                                                </template>
                                            </Menu>
                                        </slot>
                                    </div>
                                </template>
                            </UICollapsible>
                        </MenuRow>
                    </template>
                </div>
            </template>
            <div v-if="!groups.length" role="status" :class="styles.empty({ class: theme?.empty })">
                <slot name="empty" :search-term="query || ''">{{ t('dropdownMenu.noMatch') }}</slot>
            </div>
        </div>
        <slot name="content-bottom" :sub="sub" />
        <slot name="list-trailing" />
        <UITooltip
            v-if="tip && current && state.target"
            :reference="state.target"
            :text="typeof tip === 'string' ? tip : methods.resolveText(current, labelKey)"
            :location="collapsed ? 'end' : 'bottom'"
            v-bind="typeof tip === 'object' ? tip : {}"
            :open="!!state.hint && !state.expanded"
            :morph="id"
        />
        <UIPopover
            v-if="branch && !inline"
            ref="surfacePopup"
            kind="dropdown"
            v-bind="omit(popup, ['content', 'ui', 'open', 'defaultOpen'])"
            :morph="id"
            :section="state.branch"
            :open="!!state.expanded"
            :before-leave="child?.collapse"
            :unmount-on-hide="unmountOnHide"
            sub
            :content="methods.resolvePlacement()"
            :arrow="popup.arrow ?? arrow"
            :portal="popup.portal ?? portal"
            :modal="popup.modal ?? false"
            :theme="{ content: styles.content({ class: branch.ui?.content }), ...popup.ui }"
            @focus-menu="state.keyboard && child?.focus()"
            @after:leave="methods.finish"
            @enter="methods.cancel"
            @leave="methods.leave"
            @update:open="!$event && methods.collapse(!!state.keyboard)"
            @close="methods.close"
        >
            <template #content="{ close }">
                <slot v-if="$slots[(branch.slot || 'item') + '-content']" :name="(branch.slot || 'item') + '-content'" v-bind="{ item: branch, index: state.branch, active: !!branch.active, ui: styles, close }" />
                <Menu
                    v-else
                    ref="child"
                    v-model:checked="checked"
                    v-bind="inherited"
                    :items="branch.children"
                    :tree="sortable ? tree : undefined" :path="methods.resolvePath(branch)"
                    :theme="{ ...children, list: horizontal && !sortable && contentOrientation !== 'vertical' ? styles.grid() : theme?.childList, ...popup.ui }"
                    :filter="branch.filter"
                    :filter-fields="branch.filterFields"
                    orientation="vertical"
                    floating
                    sub
                    @enter="methods.cancel"
                    @leave="methods.leave"
                    @back="surfacePopup?.back()"
                    @close="close?.()"
                >
                    <template v-for="(_, name) in $slots" #[name]="scope">
                        <slot :name="name" v-bind="scope" />
                    </template>
                </Menu>
            </template>
        </UIPopover>
    </component>
</template>
