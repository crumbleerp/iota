import { tv } from '@nuxt/ui/utils/tv'
import global from '../../../ui.theme'

/** Solid surfaces inherit the semantic tint from Ripple. */
export default tv({
    slots: { base: '', layer: '', ripple: '' },
    variants: {
        color: global.variants.color,
        variant: { solid: {}, outline: {}, ghost: {}, link: {}, soft: {}, subtle: {} },
    },
    compoundVariants: [
        { variant: ['outline', 'subtle'], class: { layer: 'inset-px' } },
        { variant: ['ghost', 'link', 'outline'], class: { ripple: 'bg-current/10 dark:bg-current/10' } },
        { variant: ['soft', 'subtle'], class: { ripple: 'bg-soot/10 dark:bg-soot/10' } },
        { color: 'neutral', variant: ['soft', 'subtle'], class: { ripple: 'bg-soot/5 dark:bg-ivory/10' } },
    ],
    defaultVariants: { color: global.defaultVariants.color, variant: 'solid' },
})
