import { tv } from '@nuxt/ui/utils/tv'
import theme from '../../../ui.theme'

/** Clip each press to the host and resolve its tint from the shared surface color. */
export default tv({
    slots: {
        layer: 'ripple-layer pointer-events-none absolute inset-0 overflow-hidden',
        ripple: 'ripple-wave absolute aspect-square -translate-1/2',
    },
    variants: { color: theme.variants.color },
    defaultVariants: { color: theme.defaultVariants.color },
})
