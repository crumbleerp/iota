import { onScopeDispose, shallowRef, type Ref } from 'vue'
import { MOTION_QUERY, MOTION_SETTLE } from '../ui.const'

/** Read the current preference from handlers that run outside a component scope. */
export function prefersReducedMotion(): boolean {
    return typeof window !== 'undefined' && window.matchMedia(MOTION_QUERY).matches
}

/** Resolve the local settling curve, including any theme overrides on the target. */
export function resolveEasing(element: Element): string {
    return getComputedStyle(element).getPropertyValue('--ease-settle').trim()
}

/**
 * Resolve a press inside its control, centering keyboard and programmatic activation.
 * @param bounds Control bounds at the time of the press.
 * @param event Activation event.
 */
export function resolvePress(bounds: DOMRect, event?: MouseEvent): { x: number, y: number } {
    if (!event?.detail) return { x: bounds.width / 2, y: bounds.height / 2 }
    return { x: event.clientX - bounds.left, y: event.clientY - bounds.top }
}

/**
 * Keep the indicator centered on the press even at the edges of the control.
 * @param width Available width.
 * @param height Available height.
 * @param point Local pointer coordinates.
 */
export function resolveSeed(width: number, height: number, point?: { x: number, y: number }): { left: number, top: number, diameter: number } {
    const x = Math.max(0, Math.min(width, point?.x ?? width / 2))
    const y = Math.max(0, Math.min(height, point?.y ?? height / 2))
    const radius = Math.min(8, x, y, width - x, height - y)
    return { left: x - radius, top: y - radius, diameter: 2 * radius }
}

/** Run scoped animations and release them on disposal or a change of motion preference. */
export function useMotion(): {
    reduced: Readonly<Ref<boolean>>
    duration: number
    easing: typeof resolveEasing
    animate: (element: Element, frames: Keyframe[], options?: KeyframeAnimationOptions) => Animation | undefined
    } {
    const media = typeof window === 'undefined' ? undefined : window.matchMedia(MOTION_QUERY)
    const reduced = shallowRef<boolean>(!!media?.matches)
    const running = new Set<Animation>()
    const methods = {
        cancel() {
            for (const animation of running) animation.cancel()
            running.clear()
        },
        update() {
            reduced.value = !!media?.matches
            if (reduced.value) methods.cancel()
        },
        animate(element: Element, frames: Keyframe[], options: KeyframeAnimationOptions = {}) {
            if (reduced.value) return
            const animation = element.animate(frames, {
                duration: MOTION_SETTLE, easing: resolveEasing(element), ...options,
            })
            running.add(animation)
            animation.addEventListener('remove', methods.release)
            animation.addEventListener('finish', methods.release)
            animation.addEventListener('cancel', methods.release)
            return animation
        },
        release(event: Event) {
            if (event.target instanceof Animation) running.delete(event.target)
        },
    }
    media?.addEventListener('change', methods.update)
    onScopeDispose(() => {
        media?.removeEventListener('change', methods.update)
        methods.cancel()
    })
    return { reduced, duration: MOTION_SETTLE, easing: resolveEasing, animate: methods.animate }
}
