import { nextTick, onMounted, onUnmounted, watch } from 'vue'
import { BLUR } from '../components/element/transition/Transition.const'
import { MOTION_SETTLE } from '../ui.const'
import { prefersReducedMotion, resolveEasing } from './useMotion'

const POPUP_WINDOW = 190
const pending = new Map<string, () => void>()
const recent = new Map<string, { panel: HTMLElement, time: number, rect: DOMRect, arrow?: DOMRect, color: string }>()
const animations = new WeakMap<HTMLElement, Animation>()
const pulls = new WeakMap<HTMLElement, Animation>()
let observer: MutationObserver | undefined
let owners = 0

const methods = {
    findArrow(panel: HTMLElement) {
        return panel.querySelector<HTMLElement>(':scope > :has(> [data-slot="arrow"])')
    },
    remember(panel: HTMLElement) {
        if (!panel.dataset.popup || panel.dataset.retired !== undefined) return
        const rect = panel.getBoundingClientRect()
        if (!rect.width || !rect.height) return
        const color = getComputedStyle(panel).getPropertyValue('--popup-surface')
        const entry = { panel, rect, arrow: methods.findArrow(panel)?.getBoundingClientRect(), color, time: performance.now() }
        const key = panel.dataset.popup
        recent.set(key, entry)
        window.setTimeout(() => {
            if (recent.get(key) === entry) recent.delete(key)
        }, POPUP_WINDOW)
    },
    arrive(panel: HTMLElement) {
        const key = panel.dataset.popup
        if (!key || panel.dataset.state === 'closed') return
        animations.get(panel)?.cancel()
        delete panel.dataset.retired
        delete panel.dataset.travel
        if (prefersReducedMotion()) return
        // Portals can mount before their previous sibling reports closing.
        requestAnimationFrame(() => {
            const prior = recent.get(key)
            if (!prior || prior.panel === panel || performance.now() - prior.time > POPUP_WINDOW) return
            if (!panel.isConnected || panel.dataset.state === 'closed' || prior.panel.dataset.state !== 'closed') return
            recent.delete(key)
            if (prior.panel.dataset.side !== panel.dataset.side) return
            prior.panel.dataset.retired = prior.arrow && !methods.findArrow(panel) ? 'tip' : ''
            movePopup(panel, prior)
        })
    },
    inspect(records: MutationRecord[]) {
        const opened = new Set<HTMLElement>()
        for (const record of records) {
            if (record.type === 'attributes' && record.target instanceof HTMLElement && record.target.dataset.popup) {
                if (record.target.dataset.state === 'closed') methods.remember(record.target)
                else opened.add(record.target)
            }
            for (const node of record.addedNodes) {
                if (!(node instanceof HTMLElement)) continue
                if (node.dataset.popup) opened.add(node)
            }
        }
        opened.forEach(methods.arrive)
    },
}

/** Coordinate delayed hover exits within one popup family and nesting level. */
export function useHoverExit(key: string, close: () => void): { schedule(): void, cancel(): void, transfer(): void } {
    return {
        schedule() {
            pending.set(key, close)
        },
        cancel() {
            if (pending.get(key) === close) pending.delete(key)
        },
        transfer() {
            const previous = pending.get(key)
            if (previous && previous !== close) previous()
        },
    }
}

/**
 * Move the surface independently of its content, keeping text at its natural width.
 * @param panel Destination panel after layout.
 * @param origin Surface and arrow bounds before the layout change.
 */
export function movePopup(panel: HTMLElement, origin: { rect: DOMRect, arrow?: DOMRect, color?: string, panel?: HTMLElement }): void {
    const { rect: from, arrow, color, panel: previous } = origin
    if (prefersReducedMotion()) return
    animations.get(panel)?.cancel()
    panel.dataset.travel = ''
    const to = panel.getBoundingClientRect()
    const style = getComputedStyle(panel)
    const easing = resolveEasing(panel)
    const surface = style.getPropertyValue('--popup-surface').trim()
    const x = from.left - to.left
    const y = from.top - to.top
    const timing: KeyframeAnimationOptions = { duration: MOTION_SETTLE, easing }
    const tip = methods.findArrow(panel)
    if (tip && previous && !arrow) {
        tip.animate([{ opacity: 0 }, { opacity: 1 }], { delay: MOTION_SETTLE * 0.65, duration: 100, fill: 'backwards' })
    }
    if (tip && arrow) {
        animations.get(tip)?.cancel()
        pulls.get(tip)?.cancel()
        const target = tip.getBoundingClientRect()
        const startX = arrow.left - target.left - x
        const startY = arrow.top - target.top - y
        const horizontal = panel.dataset.side === 'top' || panel.dataset.side === 'bottom'
        const distance = horizontal ? target.left - arrow.left : target.top - arrow.top
        // Pull along the edge, leaving room for the rounded corners on clamped panels.
        const originCenter = horizontal ? arrow.left - from.left + arrow.width / 2 : arrow.top - from.top + arrow.height / 2
        const targetCenter = horizontal ? target.left - to.left + target.width / 2 : target.top - to.top + target.height / 2
        const room = distance > 0
            ? Math.min((horizontal ? from.width : from.height) - originCenter, (horizontal ? to.width : to.height) - targetCenter)
            : Math.min(originCenter, targetCenter)
        const pull = Math.sign(distance) * Math.min(Math.abs(distance), 72, Math.max(0, room - 14))
        const delay = Math.min(40, Math.abs(pull))
        const pullX = horizontal ? pull : 0
        const pullY = horizontal ? 0 : pull
        timing.delay = delay
        timing.duration = MOTION_SETTLE - delay
        timing.fill = 'backwards'
        // The two offsets cancel at rest. Their difference stretches the tip ahead
        // of the shell, then lets the shell overtake it during the rebound.
        animations.set(tip, tip.animate([
            { translate: `${startX + pullX}px ${startY + pullY}px` },
            { translate: '0px 0px' },
        ], timing))
        // Keep a small independent rebound even when the shell catches up.
        pulls.set(tip, tip.animate([
            { translate: `${-pullX}px ${-pullY}px`, easing },
            { translate: `${pullX * 0.1}px ${pullY * 0.1}px`, offset: 0.68, easing },
            { translate: '0px 0px' },
        ], { duration: MOTION_SETTLE, composite: 'add' }))
    }
    const motion = panel.animate([
        { translate: `${x}px ${y}px` },
        { translate: '0px 0px' },
    ], timing)
    animations.set(panel, motion)
    const originStyle = previous ? getComputedStyle(previous) : style
    const border = style.getPropertyValue('--popup-border').trim()
    const edge = parseFloat(style.getPropertyValue('--popup-edge')) || 0
    panel.animate([
        {
            right: `${to.width - from.width + edge}px`,
            bottom: `${to.height - from.height + edge}px`,
            borderRadius: originStyle.borderRadius,
            borderColor: originStyle.getPropertyValue('--popup-border').trim(),
        },
        { right: `${edge}px`, bottom: `${edge}px`, borderRadius: style.borderRadius, borderColor: border },
    ], { ...timing, pseudoElement: '::before' })
    if (color && color.trim() !== surface) {
        panel.animate([
            { backgroundColor: color.trim() },
            { backgroundColor: surface },
        ], { pseudoElement: '::before', delay: 60, duration: 90, easing: 'ease-in-out', fill: 'backwards' })
    }
    const dx = (from.width - to.width) / 2
    const dy = (from.height - to.height) / 2
    const insetX = Math.min(parseFloat(style.paddingLeft), parseFloat(style.paddingRight))
    const insetY = Math.min(parseFloat(style.paddingTop), parseFloat(style.paddingBottom))
    const clip = `inset(${Math.max(0, -dy - insetY)}px ${Math.max(0, -dx - insetX)}px round 6px)`
    const end = 'inset(0px 0px round 6px)'
    const side = previous?.dataset.retired === 'tip' ? previous.dataset.side : undefined
    const offsetX = dx * (Number(side === 'right') - Number(side === 'left'))
    const offsetY = dy * (Number(side === 'bottom') - Number(side === 'top'))
    if (previous) {
        animations.set(previous, previous.animate([
            { translate: '0px 0px' },
            { translate: `${-x - dx + offsetX}px ${-y - dy + offsetY}px` },
        ], timing))
    }
    for (const element of [...panel.children, ...previous?.children ?? []]) {
        if (element.querySelector(':scope > [data-slot=arrow]')) continue
        if (element.parentElement === previous || element.hasAttribute('data-outgoing')) {
            const outgoing = `inset(${Math.max(0, dy - insetY)}px ${Math.max(0, dx - insetX)}px round 6px)`
            element.animate([
                { clipPath: end, translate: '0px 0px' },
                { clipPath: outgoing, translate: previous ? `${-offsetX}px ${-offsetY}px` : `${-dx}px ${-dy}px` },
            ], timing)
            continue
        }
        element.animate([
            { clipPath: clip, translate: `${dx}px ${dy}px` },
            { clipPath: end, translate: '0px 0px' },
        ], timing)
        element.animate([BLUR.enter, BLUR.visible], { ...BLUR.resolveTiming(element), delay: 85, fill: 'backwards' })
    }
}

/**
 * Share rapid transitions only between peers of the same kind and nesting depth.
 * @param kind Overlay family.
 * @returns A group identifier for the rendered panel.
 */
export function useMorph(kind: 'dropdown' | 'popover' | 'tooltip'): string {
    onMounted(() => {
        owners++
        if (observer) return
        observer = new MutationObserver(methods.inspect)
        observer.observe(document.body, { subtree: true, childList: true, attributeFilter: ['data-state'] })
    })
    onUnmounted(() => {
        if (!import.meta.client || --owners > 0) return
        observer?.disconnect()
        observer = undefined
        recent.clear()
    })
    return kind
}

/** Dismiss once the trigger leaves the viewport or a clipping scroll container. */
export function useAnchorVisibility(anchor: () => unknown, dismiss: () => void): void {
    watch(anchor, (target, _, cleanup) => {
        if (!(target instanceof Element)) return
        const visibility = new IntersectionObserver(entries => {
            const entry = entries.at(-1)
            if (entry && !entry.isIntersecting && anchor() === target) dismiss()
        })
        visibility.observe(target)
        cleanup(() => visibility.disconnect())
    }, { flush: 'post' })
}

/**
 * Animate anchor resizing and side changes without delaying scroll or initial placement.
 * @param viewport Mounted content inside the positioning wrapper.
 * @param items Options that determine the panel height.
 */
export function usePopupAnchor(viewport: () => HTMLElement | undefined, items: () => unknown): void {
    watch(viewport, (element, _, cleanup) => {
        const wrapper = element?.closest<HTMLElement>('[data-reka-popper-content-wrapper]')
        const panel = element?.closest<HTMLElement>('.overlay-popup')
        if (!wrapper || !panel || !element) return
        let resize: Animation | undefined
        let clip: Animation | undefined
        const stop = watch(items, async () => {
            if (prefersReducedMotion() || panel.dataset.state !== 'open') return
            const from = panel.offsetHeight
            resize?.cancel()
            clip?.cancel()
            await nextTick()
            if (!panel.isConnected || panel.dataset.state !== 'open') return
            const to = panel.offsetHeight
            if (from === to) return
            const timing = { duration: MOTION_SETTLE, easing: resolveEasing(panel) }
            clip = element.animate([{ overflow: 'clip' }, { overflow: 'clip' }], timing)
            resize = panel.animate([{ height: `${from}px` }, { height: `${to}px` }], timing)
        })
        let height = wrapper.style.getPropertyValue('--reka-popper-anchor-height')
        let width = wrapper.style.getPropertyValue('--reka-popper-anchor-width')
        let side = panel.dataset.side
        let transform = wrapper.style.transform
        let travel: Animation | undefined
        const observer = new MutationObserver(() => {
            const before = transform
            transform = wrapper.style.transform
            const flipped = side && side !== panel.dataset.side
            side = panel.dataset.side
            if (before === transform) return
            const nextHeight = wrapper.style.getPropertyValue('--reka-popper-anchor-height')
            const nextWidth = wrapper.style.getPropertyValue('--reka-popper-anchor-width')
            const resized = height && width && (height !== nextHeight || width !== nextWidth)
            height = nextHeight
            width = nextWidth
            if ((!resized && !flipped) || !before || !transform || before.includes('%') || transform.includes('%') || prefersReducedMotion()) return
            const offset = travel?.playState === 'running' ? getComputedStyle(wrapper).translate.split(' ') : []
            travel?.cancel()
            // Animate the offset only, leaving the popper transform free to follow further scrolling.
            const start = new DOMMatrixReadOnly(before)
            const end = new DOMMatrixReadOnly(transform)
            const dx = start.e - end.e + (parseFloat(offset[0] ?? '') || 0)
            const dy = start.f - end.f + (parseFloat(offset[1] ?? '') || 0)
            travel = wrapper.animate([
                { translate: `${dx}px ${dy}px` },
                { translate: '0px 0px' },
            ], { duration: MOTION_SETTLE, easing: resolveEasing(wrapper) })
        })
        observer.observe(wrapper, { attributeFilter: ['style'] })
        cleanup(() => {
            stop()
            resize?.cancel()
            clip?.cancel()
            observer.disconnect()
            travel?.cancel()
        })
    }, { flush: 'post' })
}
