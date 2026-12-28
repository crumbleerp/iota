import { tv } from '@nuxt/ui/utils/tv'
import recipe from '#build/ui/marquee'

/** Keep Nuxt UI motion and soften the edges without painting over the parent surface. */
export default tv({
    extend: recipe,
    slots: {
        root: 'ui-marquee min-w-0 motion-reduce:overflow-auto',
    },
    compoundVariants: [
        { overlay: true, class: { root: 'before:hidden after:hidden' } },
        { overlay: true, orientation: 'horizontal', class: { root: 'motion-safe:mask-x-from-80%' } },
        { overlay: true, orientation: 'vertical', class: { root: 'motion-safe:mask-y-from-80%' } },
    ],
})
