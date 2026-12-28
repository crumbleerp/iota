import { onScopeDispose } from 'vue'
import { BLUR } from '../components/element/transition/Transition.const'
import { resolveSeed, useMotion } from './useMotion'

/** Move a shared highlight between controls without stretching their contents. */
export function useIndicator(trackLayout = false): {
    settle: () => Promise<void>
    paint: (surface: HTMLElement, previous: string, point?: { x: number, y: number }) => void
    reveal: (content: HTMLElement) => void
    remember: (target: HTMLElement) => void
    transfer: (surface: HTMLElement, previous: HTMLElement | null, target: HTMLElement | null, horizontal: boolean, point?: { x: number, y: number }, slide?: { offset: number, delay: number }) => void
    hide: (surface: HTMLElement | null, immediate?: boolean) => void
    follow: (surface: HTMLElement | null, target: HTMLElement, horizontal: boolean, event?: Event) => void
    } {
    const motion = useMotion()
    let travel: Animation | undefined
    let paint: { layer: Animation, base?: Animation, from: string, to: string } | undefined
    let reveal: Animation | undefined
    let hovered: HTMLElement | undefined
    let entrance: Animation | undefined
    let appearance: Keyframe | undefined
    let mask: Animation | undefined
    let observer: ResizeObserver | undefined
    const methods = {
        remember(target: HTMLElement) {
            const { backgroundColor, boxShadow, borderRadius } = getComputedStyle(target)
            appearance = { backgroundColor, boxShadow, borderRadius, ...BLUR.visible }
        },
        resize(surface: HTMLElement, rect: DOMRect, finish: Keyframe, direction: PlaybackDirection, point?: { x: number, y: number }) {
            const { left, top, diameter } = resolveSeed(rect.width, rect.height, point)
            return motion.animate(surface, [
                {
                    ...finish, ...BLUR.enter,
                    translate: `${left}px ${top}px`,
                    width: `${diameter}px`, height: `${diameter}px`, borderRadius: `${rect.height / 2}px`,
                },
                {
                    ...finish,
                    translate: '0px 0px', width: `${rect.width}px`, height: `${rect.height}px`,
                },
            ], { direction })
        },
        move(surface: HTMLElement, from: DOMRect, rect: DOMRect, horizontal: boolean, appearance: Keyframe = {}, start: Keyframe = appearance) {
            const dx = from.left - rect.left
            const dy = from.top - rect.top
            const stretch = Math.min(Math.hypot(dx, dy) * 0.45, 36)
            const width = (from.width + rect.width) / 2 + (horizontal ? stretch : 0)
            const height = (from.height + rect.height) / 2 + (horizontal ? 0 : stretch)
            travel = motion.animate(surface, [
                { ...start, translate: `${dx}px ${dy}px`, width: `${from.width}px`, height: `${from.height}px` },
                { translate: `${dx / 2 + (from.width + rect.width - 2 * width) / 4}px ${dy / 2 + (from.height + rect.height - 2 * height) / 4}px`, width: `${width}px`, height: `${height}px`, borderRadius: '18px', offset: 0.5 },
                { ...appearance, translate: '0px 0px', width: `${rect.width}px`, height: `${rect.height}px` },
            ])
        },
        bounds(target: HTMLElement) {
            const rect = target.getBoundingClientRect()
            // Measure the destination of a reordering row, independent of its FLIP translation.
            const row = target.closest('[data-menu-transition] > *')
            if (row) {
                const transform = getComputedStyle(row).transform
                if (transform !== 'none') {
                    const offset = new DOMMatrixReadOnly(transform)
                    rect.x -= offset.m41
                    rect.y -= offset.m42
                }
            }
            return rect
        },
        align(surface: HTMLElement, rect: DOMRect) {
            const container = surface.parentElement
            if (!container) return
            const parent = container.getBoundingClientRect()
            Object.assign(surface.style, {
                left: `${rect.left - parent.left + container.scrollLeft - container.clientLeft}px`,
                top: `${rect.top - parent.top + container.scrollTop - container.clientTop}px`,
                width: `${rect.width}px`,
                height: `${rect.height}px`,
            })
        },
    }
    onScopeDispose(() => observer?.disconnect())
    return {
        remember: methods.remember,
        reveal(content) {
            reveal?.cancel()
            reveal = motion.animate(content, [BLUR.enter, BLUR.visible], BLUR.resolveTiming(content))
        },
        paint(surface, previous, point) {
            const target = surface.parentElement
            if (!target || motion.reduced.value) return
            const running = paint?.layer.playState === 'running'
            const from = running && paint ? paint.to : previous
            const baseEffect = paint?.base?.effect
            if (paint?.base) paint.base.effect = null
            const { backgroundColor: to, borderRadius } = getComputedStyle(target)
            if (running && paint?.from === to) {
                if (paint.base && baseEffect) {
                    paint.base.effect = baseEffect
                    paint.base.reverse()
                }
                paint.layer.reverse()
                paint.from = from
                paint.to = to
                return
            }
            paint?.base?.cancel()
            paint?.layer.cancel()
            paint = undefined
            if (from === to) return
            const rect = target.getBoundingClientRect()
            const closing = to === 'rgba(0, 0, 0, 0)'
            const finish = { ...BLUR.visible, backgroundColor: closing ? from : to, borderRadius }
            const layer = methods.resize(surface, rect, finish, closing ? 'reverse' : 'normal', point)
            if (!layer) return
            const backdrop = { backgroundColor: closing ? to : from }
            const base = motion.animate(target, [backdrop, backdrop])
            paint = { layer, base, from, to }
        },
        async settle() {
            if (travel?.playState !== 'running') return
            try {
                await travel.finished
            } catch (error) {
                if (!(error instanceof DOMException && error.name === 'AbortError')) throw error
            }
        },
        hide(surface, immediate) {
            if (!surface || (!immediate && surface.style.opacity !== '1')) return
            observer?.disconnect()
            const { opacity, filter, borderRadius } = getComputedStyle(surface)
            surface.style.opacity = '0'
            if (immediate || motion.reduced.value) {
                travel?.cancel()
                hovered = undefined
                return
            }
            if (entrance && entrance === travel && entrance.playState === 'running') {
                entrance.reverse()
                return
            }
            const rect = surface.getBoundingClientRect()
            travel?.cancel()
            if (hovered !== surface.parentElement) methods.align(surface, rect)
            travel = methods.resize(surface, rect, { opacity, filter, borderRadius }, 'reverse')
        },
        follow(surface, target, horizontal, event) {
            if (!surface?.parentElement) return
            const rect = methods.bounds(target)
            const same = hovered && (hovered.contains(target) || target.contains(hovered))
            if (same && surface.style.opacity === '1') return
            const { opacity, filter, borderRadius } = getComputedStyle(surface)
            const from = Number(opacity) > 0 ? surface.getBoundingClientRect() : undefined
            hovered = target
            surface.style.opacity = '1'
            if (same && entrance && entrance === travel && entrance.playState === 'running') {
                entrance.reverse()
                return
            }
            travel?.cancel()
            if (target !== surface.parentElement) methods.align(surface, rect)
            if (trackLayout) {
                observer?.disconnect()
                observer = new ResizeObserver(() => methods.align(surface, methods.bounds(target)))
                for (const item of surface.parentElement.children) {
                    if (item !== surface) observer.observe(item)
                }
            }
            if (motion.reduced.value) return
            const finish = { ...BLUR.visible, borderRadius: getComputedStyle(surface).borderRadius }
            if (from?.width) methods.move(surface, from, rect, horizontal, finish, { opacity, filter, borderRadius })
            else {
                const point = event instanceof MouseEvent ? { x: event.clientX - rect.left, y: event.clientY - rect.top } : undefined
                travel = methods.resize(surface, rect, finish, 'normal', point)
                entrance = travel
            }
        },
        transfer(surface, previous, target, horizontal, point, slide) {
            const moving = travel?.playState === 'running'
            const from = moving ? surface.getBoundingClientRect() : previous?.getBoundingClientRect()
            if (moving && !target) {
                methods.remember(surface)
                const { opacity, filter } = getComputedStyle(surface)
                appearance = { ...appearance, opacity, filter }
            }
            travel?.cancel()
            mask?.cancel()
            if (target) methods.remember(target)
            if (!appearance || motion.reduced.value) return
            if (!target) {
                if (!from?.width) return
                methods.align(surface, from)
                travel = methods.resize(surface, from, appearance, 'reverse', point)
                return
            }
            const rect = target.getBoundingClientRect()
            if (!rect.width || (!slide && rect.left === from?.left && rect.top === from.top)) return
            methods.align(surface, rect)
            const duration = motion.duration + (slide?.delay ?? 0)
            if (slide && from?.width) {
                const easing = motion.easing(surface)
                travel = motion.animate(surface, [
                    { ...appearance, translate: `${from.left - rect.left}px`, easing },
                    { ...appearance, translate: `${slide.offset}px`, offset: slide.delay / duration, easing },
                    { ...appearance, translate: '0px' },
                ], { duration, easing: 'linear' })
            } else if (from?.width) methods.move(surface, from, rect, horizontal, appearance)
            else travel = methods.resize(surface, rect, appearance, 'normal', point)
            const clear = { backgroundColor: 'transparent', boxShadow: 'none' }
            mask = motion.animate(target, [clear, clear], { duration })
        },
    }
}
