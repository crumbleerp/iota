import { useId } from 'vue'
import { MOTION_FEEDBACK } from '../ui.const'
import { useMotion } from './useMotion'

/**
 * Give a persistent panel feedback without interrupting its native gestures.
 * @param notify Forward the blocked dismissal to the caller.
 * @returns A marker for the teleported panel and its close prevention handler.
 */
export function useDismissFeedback(notify: () => void): {
    marker: { 'data-dialog': string }
    prevent: () => void
} {
    const motion = useMotion()
    const id = useId()
    const marker = { 'data-dialog': id }
    let shake: Animation | undefined
    let pulse: Animation | undefined

    const methods = {
        prevent() {
            notify()
            if (motion.reduced.value) return
            const panel = document.querySelector<HTMLElement>(`[data-dialog="${id}"]`)
            if (!panel) return

            const direction = panel.dataset.vaulDrawerDirection
            const axis = direction === 'bottom' || direction === 'top' ? 'Y' : 'X'
            const sign = direction === 'top' || direction === 'left' ? -1 : 1
            const easing = motion.easing(panel)
            shake?.cancel()
            shake = motion.animate(panel, [0, -4, 3, -1.5, 0].map(distance => ({
                transform: `translate${axis}(${sign * distance}px)`,
                easing,
            })), { duration: MOTION_FEEDBACK, easing: 'linear', composite: 'add' })

            const handle = panel.querySelector<HTMLElement>(':scope > [data-vaul-handle]')
            pulse?.cancel()
            if (!handle) return
            const opacity = getComputedStyle(handle).opacity
            pulse = motion.animate(handle, [{ opacity }, { opacity: 1, offset: 0.3 }, { opacity }], {
                duration: MOTION_FEEDBACK,
                easing: 'ease-in-out',
            })
        },
    }

    return { marker, prevent: methods.prevent }
}
