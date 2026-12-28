/** Shared content transition. Geometry uses its own settling curve. */
export const BLUR = {
    enter: { opacity: 0, filter: 'var(--motion-blur-in)' },
    visible: { opacity: 1, filter: 'none' },
    leave: { opacity: 0, filter: 'var(--motion-blur-out)' },
    resolveTiming(element: Element): { duration: number, easing: string } {
        const style = getComputedStyle(element)
        return {
            duration: parseFloat(style.getPropertyValue('--motion-blur-duration')),
            easing: style.getPropertyValue('--motion-blur-easing').trim(),
        }
    },
}

/** Keep the surface mounted until the radius settles, independently of the layout transition. */
export const TRANSITION_SURFACE = 360
