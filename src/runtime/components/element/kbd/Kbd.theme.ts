import { tv } from '@nuxt/ui/utils/tv'
import label from '../../internal/label/Label.theme'

/** Flat keycaps with a centered label above the ripple. */
export default tv({
    base: 'relative isolate inline-flex shrink-0 items-center justify-center whitespace-nowrap align-middle font-cousine font-normal leading-none tabular-nums',
    variants: {
        ...label.variants,
        size: {
            sm: 'h-5 min-w-5 rounded-sm px-1 text-xs',
            md: 'h-6 min-w-6 rounded-sm px-1 text-sm',
            lg: 'h-8 min-w-8 rounded-md px-1.5 text-base',
        },
    },
    compoundVariants: label.compoundVariants,
    defaultVariants: { size: 'md', color: 'neutral', variant: 'outline' },
})

/** Compensate for the baseline of keyboard symbols in Cousine and fallback fonts. */
export const KBD_OFFSETS = new Map(Object.entries({
    '⌃': 'translate-y-1',
    '⌘': 'translate-y-0.5 scale-125',
    '⌥': 'translate-y-px',
    '↵': '-translate-y-px',
    '↖': '-translate-y-px',
    '↘': '-translate-y-px',
    '⇧': 'font-bold scale-125', '⇪': 'font-bold scale-125', '⇥': '', '⇞': '', '⇟': '',
    '↑': '', '→': '', '↓': '', '←': '', '-': '', Space: '',
}))
