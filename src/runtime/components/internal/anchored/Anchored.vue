<script setup lang="ts">
    import { cloneVNode } from 'vue'
    import { movePopup, useAnchorVisibility, useHoverExit } from '../../../composables/useMorph'
    import { useMotion } from '../../../composables/useMotion'
    import { resolveTrigger } from '../../internal/trigger/Trigger.utils'
    import recipe from './Anchored.theme'
    import type { Popover } from '../../overlay/popover/Popover.types'
    import type { resolvePosition } from '../../overlay/popover/Popover.utils'
    import type { PopoverProps, PopoverSlots, TooltipProps } from '@nuxt/ui'

    defineOptions({ inheritAttrs: false })
    const props = withDefaults(defineProps<Popover.Props & {
        content?: PopoverProps['content']
        theme?: PopoverProps['ui']
        kind: 'popover' | 'tooltip' | 'dropdown'
        color?: string
        tooltip?: TooltipProps
        popup: string
        placement?: ReturnType<typeof resolvePosition>
        beforeLeave?: () => Promise<void> | undefined
        section?: number
        disabled?: boolean
        sub?: boolean
        unmountOnHide?: boolean
    }>(), { open: undefined, portal: true, dismissible: true, unmountOnHide: true })
    const emit = defineEmits<{
        'after:leave': [], 'update:open': [value: boolean], 'close:prevent': [],
        close: [], enter: [], leave: [], focusMenu: [last?: boolean],
    }>()
    const slots = defineSlots<PopoverSlots>()
    const attrs = useAttrs()
    const id = useId()
    const parent = props.reference ?? props.content?.reference
    const owner = import.meta.client && parent instanceof HTMLElement ? parent.closest<HTMLElement>('[data-family]') : undefined
    const group = owner ? props.popup + owner.id : props.popup
    const exit = useHoverExit(group, () => methods.toggle(false))
    const family = owner?.dataset.family ?? id
    const panel = useTemplateRef<HTMLElement>('panel')
    const tip = useTemplateRef<HTMLElement>('tip')
    const body = useTemplateRef<HTMLElement>('body')
    let timer: ReturnType<typeof setTimeout> | undefined
    const styles = computed<ReturnType<typeof recipe>>(() => recipe({ kind: props.kind }))
    const state = ref<{
        open?: boolean
        keyboard?: boolean
        last?: boolean
        mounted?: boolean
        visible?: boolean
        revision?: number
        point?: DOMRect
        anchor?: HTMLElement
        target?: HTMLElement
        placement?: ReturnType<typeof methods.placePanel>
    }>({})
    let observer: ResizeObserver | undefined
    let flip: Animation | undefined
    const motion = useMotion()

    const methods = {
        placePanel(anchor: Omit<DOMRect, 'toJSON'>, panel: HTMLElement, options: PopoverProps['content'], rtl: boolean, arrow: number): {
            side: 'left' | 'right' | 'top' | 'bottom'
            align: 'start' | 'center' | 'end'
            style: Record<string, string>
        } {
            const placement = props.placement
            const centered = placement?.['data-centered']
            let side = placement?.side ?? options?.side ?? 'bottom'
            const align = placement?.align ?? options?.align ?? 'center'
            const viewport = window.visualViewport
            const margin = options?.collisionPadding
            const padding = typeof margin === 'number' ? { top: margin, right: margin, bottom: margin, left: margin } : margin
            const left = (viewport?.offsetLeft ?? 0) + (padding?.left ?? 8)
            const top = (viewport?.offsetTop ?? 0) + (padding?.top ?? 8)
            const right = (viewport?.offsetLeft ?? 0) + (viewport?.width ?? document.documentElement.clientWidth) - (padding?.right ?? 8)
            const bottom = (viewport?.offsetTop ?? 0) + (viewport?.height ?? document.documentElement.clientHeight) - (padding?.bottom ?? 8)
            const available = Math.max(0, bottom - top)
            const gap = (placement?.sideOffset ?? options?.sideOffset ?? 8) + arrow
            const horizontal = side === 'top' || side === 'bottom'
            const space = {
                left: anchor.left - left, top: anchor.top - top,
                right: right - anchor.right, bottom: bottom - anchor.bottom,
            }
            const opposite = { left: 'right', right: 'left', top: 'bottom', bottom: 'top' } as const
            const avoid = placement?.avoidCollisions ?? options?.avoidCollisions ?? true
            const limit = Math.max(0, right - left)
            const width = avoid ? Math.min(panel.offsetWidth, limit) : panel.offsetWidth
            const height = Math.min(panel.offsetHeight, available)
            if (avoid && space[side] < (horizontal ? height : width) + gap && space[opposite[side]] > space[side]) side = opposite[side]

            const maxHeight = horizontal && !centered && avoid ? Math.max(0, space[side] - gap) : available
            const visible = Math.min(height, maxHeight)
            const offset = (placement?.alignOffset ?? options?.alignOffset ?? 0) * (rtl && horizontal ? -1 : 1)
            const start = (align === 'start') !== (horizontal && rtl)
            const factor = align === 'center' ? 0.5 : Number(!start)
            let x = anchor.left + (anchor.width - width) * factor + offset
            let y = anchor.top + (anchor.height - visible) * factor + offset
            if (side === 'right') x = anchor.right + gap
            if (side === 'left') x = anchor.left - gap - width
            if (side === 'top') y = anchor.top - gap - visible
            if (side === 'bottom') y = centered ? anchor.top + (anchor.height - visible) / 2 : anchor.bottom + gap
            if (avoid) {
                x = Math.max(left, Math.min(x, right - width))
                y = Math.max(top, Math.min(y, bottom - visible))
            }

            const center = horizontal ? anchor.left + anchor.width / 2 - x : anchor.top + anchor.height / 2 - y
            const tip = Math.max(14, Math.min(center, (horizontal ? width : visible) - 14))
            return {
                side, align,
                style: {
                    left: `${x}px`, top: `${y}px`, maxHeight: `${maxHeight}px`,
                    ...(avoid && { '--popup-limit': `${limit}px` }),
                    '--popup-width': `${anchor.width}px`,
                    '--popup-tip': `${tip}px`,
                },
            }
        },
        createAnchor() {
            const node = resolveTrigger(slots.anchor?.({ close: methods.close }))
            if (node) return cloneVNode(node, { onVnodeMounted: methods.bindTarget, onVnodeUpdated: methods.bindTarget })
        },
        bindTarget(node: import('vue').VNode) {
            if (node.el instanceof HTMLElement) state.value.target = node.el
        },
        createTrigger(scope: { open: boolean }) {
            const trigger = resolveTrigger(slots.default?.(scope))
            if (!trigger) return
            if (props.mode === 'context' && props.disabled) return trigger
            return cloneVNode(trigger, {
                ...attrs,
                ...(props.kind === 'tooltip'
                    ? { 'aria-describedby': [trigger.props?.['aria-describedby'], opened.value && id].filter(Boolean).join(' ') || undefined }
                    : { 'aria-haspopup': props.kind === 'dropdown' ? 'menu' : 'dialog', 'aria-controls': opened.value ? id : undefined, 'aria-expanded': opened.value }),
                ...(props.mode !== 'context' && { 'aria-disabled': props.disabled || undefined }),
                onVnodeMounted: methods.bind,
                onVnodeUpdated: methods.bind,
                onFocus: methods.focus,
                onBlur: methods.blur,
                onPointerenter: methods.enter,
                onPointerleave: methods.leave,
                ...(props.mode === 'context'
                    ? { tabindex: trigger.props?.tabindex ?? 0, onContextmenu: methods.context }
                    : { onClick: methods.press }),
                onKeydown: methods.navigate,
            })
        },
        bind(node: import('vue').VNode | Event) {
            const anchor = 'currentTarget' in node ? node.currentTarget : node.el
            if (anchor instanceof HTMLElement && anchor !== panel.value) state.value.anchor = anchor
        },
        focus(event: FocusEvent) {
            methods.bind(event)
            if (props.mode !== 'hover' || opened.value || props.sub) return
            if (props.tooltip?.ignoreNonKeyboardFocus !== false && event.target instanceof Element && !event.target.matches(':focus-visible')) return
            methods.toggle(true)
        },
        blur(event: FocusEvent) {
            if (props.mode !== 'hover' || props.sub || !opened.value) return
            if (event.relatedTarget instanceof Node && panel.value?.contains(event.relatedTarget)) return
            methods.leave()
        },
        cancelLeave() {
            clearTimeout(timer)
            exit.cancel()
        },
        enter(event: PointerEvent) {
            methods.bind(event)
            if (props.sub || props.mode !== 'hover' || event.pointerType === 'touch') return
            methods.cancelLeave()
            if (!opened.value) timer = setTimeout(methods.toggle, props.openDelay, true)
        },
        leave(event?: PointerEvent) {
            if (props.sub || props.mode !== 'hover' || event?.pointerType === 'touch') return
            methods.cancelLeave()
            if (!opened.value || state.value.keyboard || !props.dismissible) return
            exit.schedule()
            timer = setTimeout(methods.toggle, props.closeDelay, false)
        },
        press(event: MouseEvent) {
            methods.bind(event)
            if (props.kind === 'tooltip' && props.mode === 'hover' && !props.enableTouch) {
                if (!props.tooltip?.disableClosingTrigger && props.dismissible) methods.toggle(false)
                return
            }
            if (props.mode === 'hover' && event.detail && !(props.enableTouch && (event as PointerEvent).pointerType === 'touch')) return
            if (event.defaultPrevented) return
            methods.toggle(!opened.value)
        },
        context(event: MouseEvent | KeyboardEvent) {
            if (event.defaultPrevented || props.disabled || !(event.currentTarget instanceof HTMLElement)) return
            event.preventDefault()
            event.stopPropagation()
            const rect = event.currentTarget.getBoundingClientRect()
            state.value.point = event instanceof MouseEvent && (event.button === 2 || event.clientX || event.clientY)
                ? new DOMRect(event.clientX, event.clientY)
                : new DOMRect(rect.left + rect.width / 2, rect.top + rect.height / 2)
            if (opened.value) {
                methods.position()
                if (props.kind === 'dropdown') emit('focusMenu')
                return
            }
            methods.toggle(true)
        },
        navigate(event: KeyboardEvent) {
            methods.bind(event)
            if (props.mode === 'context') {
                if (event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey)) methods.context(event)
                return
            }
            if (props.kind !== 'dropdown' || event.defaultPrevented || props.disabled || !['ArrowUp', 'ArrowDown'].includes(event.key)) return
            event.preventDefault()
            state.value.keyboard = true
            state.value.last = event.key === 'ArrowUp' || undefined
            methods.toggle(true)
        },
        toggle(value: boolean) {
            methods.cancelLeave()
            if (value && props.disabled) return
            state.value.open = value || undefined
            emit('update:open', value)
        },
        close() {
            methods.toggle(false)
            emit('close')
            if (!props.sub && props.mode !== 'hover') state.value.anchor?.focus({ preventScroll: true })
        },
        escape(event: KeyboardEvent) {
            if (event.key !== 'Escape' || event.isComposing || event.defaultPrevented || !opened.value) return
            const panels = document.querySelectorAll('[data-popup][data-family][data-state="open"]')
            if (panel.value === panels.item(panels.length - 1)) methods.dismiss(event)
        },
        dismiss(event: KeyboardEvent) {
            if (!opened.value) return
            if (props.modal && event.key === 'Tab' && panel.value) {
                const controls = Array.from(panel.value.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input:not(:disabled), [tabindex="0"]'))
                    .filter(control => control.tabIndex >= 0 && control.getClientRects().length && !control.closest('[inert]'))
                if (!controls.length || document.activeElement === controls.at(event.shiftKey ? 0 : -1)) {
                    event.preventDefault()
                    controls.at(event.shiftKey ? -1 : 0)?.focus()
                }
                return
            }
            if (event.key !== 'Escape' || event.defaultPrevented) return
            event.preventDefault()
            event.stopPropagation()
            if (!props.dismissible) return emit('close:prevent')
            methods.toggle(false)
            const anchor = props.reference ?? props.content?.reference ?? state.value.target ?? state.value.anchor
            if (props.mode !== 'hover' && anchor instanceof HTMLElement) anchor.focus({ preventScroll: true })
        },
        outside(event: PointerEvent) {
            if (family !== id || !opened.value || !(event.target instanceof Element)) return
            const target = props.reference ?? props.content?.reference
            if (target instanceof HTMLElement && target.contains(event.target)) return
            if (state.value.target?.contains(event.target)) return
            if (event.target.closest('[data-family]')?.getAttribute('data-family') === family) return
            if (state.value.anchor?.contains(event.target) && (props.mode !== 'context' || event.button === 2)) return
            if (props.modal && event.button !== 2) event.preventDefault()
            if (!props.dismissible) return emit('close:prevent')
            methods.toggle(false)
        },
        scroll(event: Event) {
            if (!opened.value || !panel.value) return
            const scroller = event.target
            if (scroller instanceof Node && panel.value.contains(scroller)) return
            if (props.mode === 'context' && props.dismissible) {
                if (!(scroller instanceof Element) || scroller.contains(state.value.anchor ?? null)) methods.toggle(false)
                return
            }
            methods.position()
        },
        position() {
            const target = props.reference ?? props.content?.reference ?? state.value.target ?? state.value.anchor
            if (!panel.value || !target || !opened.value) return
            const rect = props.mode === 'context' && state.value.point ? state.value.point : target.getBoundingClientRect()
            const rtl = getComputedStyle(panel.value).direction === 'rtl'
            const shell = panel.value
            const previous = state.value.placement
            const next = methods.placePanel(rect, shell, props.content, rtl, props.arrow ? 6 : 0)
            state.value.placement = next
            // Track scrolling directly. Only animate the displacement when collision handling flips sides.
            if (previous && previous.side !== next.side && !motion.reduced.value) {
                const from = shell.getBoundingClientRect()
                flip?.cancel()
                const x = from.left - parseFloat(next.style.left!)
                const y = from.top - parseFloat(next.style.top!)
                flip = motion.animate(shell, [{ translate: `${x}px ${y}px` }, { translate: '0px 0px' }])
            }
        },
        observe() {
            observer?.disconnect()
            if (!panel.value) return
            observer ??= new ResizeObserver(methods.position)
            observer.observe(panel.value)
            const anchor = props.reference ?? props.content?.reference ?? state.value.target ?? state.value.anchor
            if (anchor instanceof Element) observer.observe(anchor)
        },
        async move() {
            const shell = panel.value
            if (!shell || !opened.value || !state.value.visible || !state.value.placement) return
            // Measure before Vue patches the children, including any unfinished motion.
            const target = props.reference ?? props.content?.reference
            if (target && !(target instanceof Element)) {
                methods.position()
                return
            }
            if (props.section === undefined) state.value.revision = (state.value.revision ?? 0) + 1
            const from = { rect: shell.getBoundingClientRect(), arrow: tip.value?.getBoundingClientRect() }
            await nextTick()
            methods.position()
            await nextTick()
            if (!opened.value || !body.value || !shell.isConnected) return
            if (props.mode !== 'hover' || state.value.keyboard) emit('focusMenu')
            methods.observe()
            movePopup(shell, from)
        },
        retire(element: Element) {
            if (!(element instanceof HTMLElement)) return
            if (!panel.value) return
            const style = getComputedStyle(panel.value)
            element.style.width = `${element.getBoundingClientRect().width}px`
            element.style.left = style.paddingLeft
            element.style.top = style.paddingTop
            element.dataset.outgoing = ''
            element.inert = true
        },
        async display(value: boolean, _previous?: boolean, onCleanup?: (cancel: () => void) => void) {
            observer?.disconnect()
            flip?.cancel()
            if (!value) {
                state.value.keyboard = undefined
                state.value.last = undefined
                if (!state.value.visible) return
                let cancelled = false
                onCleanup?.(() => { cancelled = true })
                await props.beforeLeave?.()
                if (cancelled || opened.value) return
                state.value.visible = undefined
                await nextTick()
                await Promise.allSettled(panel.value?.getAnimations().map(animation => animation.finished) ?? [])
                if (cancelled || opened.value) return
                state.value.placement = undefined
                emit('after:leave')
                return
            }
            if (props.mode === 'hover' && !props.sub) exit.transfer()
            state.value.visible = true
            await nextTick()
            if (!opened.value || !panel.value) return
            methods.position()
            methods.observe()
            await nextTick()
            if (props.mode === 'hover' && !state.value.keyboard) return
            if (props.kind === 'dropdown') emit('focusMenu', state.value.last)
            else if (props.kind === 'popover' && panel.value) {
                const event = new Event('openAutoFocus', { cancelable: true })
                props.content?.onOpenAutoFocus?.(event)
                if (!event.defaultPrevented) {
                    const control = panel.value.querySelector<HTMLElement>('button:not(:disabled), a[href], input:not(:disabled), [tabindex="0"]')
                    const target = control ?? panel.value
                    target.focus({ preventScroll: true })
                }
            }
        },
    }
    const opened = computed<boolean>(() => !props.disabled && (props.open ?? !!state.value.open))
    if (props.defaultOpen) state.value.open = true
    useAnchorVisibility(() => opened.value && props.dismissible
        ? props.reference ?? props.content?.reference ?? state.value.target ?? state.value.anchor
        : undefined, () => methods.toggle(false))
    watch(opened, methods.display)
    watchEffect(cleanup => {
        if (!state.value.mounted || !opened.value || !props.modal || props.sub) return
        const anchor = props.reference ?? props.content?.reference ?? state.value.target ?? state.value.anchor
        const locked = new Set<HTMLElement>([document.documentElement])
        let parent = anchor instanceof Element ? anchor.parentElement : null
        while (parent) {
            if (parent.dataset.iotaScrollLock || /auto|scroll/.test(getComputedStyle(parent).overflow)) locked.add(parent)
            parent = parent.parentElement
        }
        for (const element of locked) {
            element.dataset.iotaScrollLock = String(Number(element.dataset.iotaScrollLock ?? 0) + 1)
        }
        cleanup(() => {
            for (const element of locked) {
                const remaining = Number(element.dataset.iotaScrollLock) - 1
                if (remaining > 0) element.dataset.iotaScrollLock = String(remaining)
                else delete element.dataset.iotaScrollLock
            }
        })
    })
    watch(() => props.reference ?? props.content?.reference, methods.move)
    watch(() => [props.placement, props.content, props.arrow], methods.position, { flush: 'post' })
    onMounted(() => {
        state.value.mounted = true
        if (opened.value) void methods.display(true)
        document.addEventListener('keydown', methods.escape)
        document.addEventListener('pointerdown', methods.outside, true)
        window.addEventListener('scroll', methods.scroll, true)
        window.addEventListener('resize', methods.position)
        window.visualViewport?.addEventListener('resize', methods.position)
        window.visualViewport?.addEventListener('scroll', methods.position)
    })
    onScopeDispose(() => {
        methods.cancelLeave()
        observer?.disconnect()
        if (!import.meta.client) return
        document.removeEventListener('keydown', methods.escape)
        document.removeEventListener('pointerdown', methods.outside, true)
        window.removeEventListener('scroll', methods.scroll, true)
        window.removeEventListener('resize', methods.position)
        window.visualViewport?.removeEventListener('resize', methods.position)
        window.visualViewport?.removeEventListener('scroll', methods.position)
    })
    defineExpose({ cancelLeave: methods.cancelLeave, leave: methods.leave, close: methods.close, back: methods.toggle })
</script>

<template>
    <component :is="methods.createTrigger({ open: opened })" v-if="$slots.default" />
    <component :is="methods.createAnchor()" v-if="$slots.anchor" />
    <Teleport v-if="state.mounted" :to="typeof portal === 'boolean' ? 'body' : portal" :disabled="portal === false">
        <div
            v-if="state.visible || state.placement || !unmountOnHide"
            v-show="state.visible || state.placement"
            :id="!$slots.default && attrs.id ? String(attrs.id) : id"
            ref="panel"
            :data-popup="group"
            data-slot="content"
            :role="kind === 'dropdown' ? undefined : kind === 'tooltip' ? 'tooltip' : 'dialog'"
            :aria-modal="modal && kind === 'popover' || undefined"
            :tabindex="kind === 'popover' ? -1 : undefined"
            :data-centered="placement?.['data-centered']"
            :data-color="color"
            :data-family="family"
            :data-side="state.placement?.side ?? content?.side ?? 'bottom'"
            :data-align="state.placement?.align ?? content?.align ?? 'center'"
            :data-state="state.visible ? 'open' : 'closed'"
            :inert="!state.visible"
            :style="state.placement?.style ?? { visibility: 'hidden' }"
            :class="styles.content({ class: [tooltip?.disableHoverableContent && 'pointer-events-none', theme?.content] })"
            @pointerenter="methods.enter($event); emit('enter')"
            @pointerleave="methods.leave($event); emit('leave')"
            @keydown="methods.dismiss"
        >
            <Transition name="popup-swap" @before-leave="methods.retire">
                <div :key="section ?? state.revision" ref="body" :class="styles.body()">
                    <slot name="content" :close="methods.close" />
                </div>
            </Transition>
            <span v-if="arrow" ref="tip" :class="styles.tip()">
                <svg data-slot="arrow" rounded="true" width="12" height="6" viewBox="0 0 12 6" :class="styles.arrow({ class: theme?.arrow })">
                    <path d="M0 0Q6 10 12 0" />
                </svg>
            </span>
        </div>
    </Teleport>
</template>
