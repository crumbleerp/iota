import { tv } from '@nuxt/ui/utils/tv'
import checkbox from '../checkbox/Checkbox.theme'

/** Match checkbox spacing and keep the circular mark independent of label length. */
export default tv({
    slots: {
        root: 'group/radio relative flex min-w-0 gap-2.5 text-default motion-safe:transition-colors motion-safe:duration-200',
        container: 'flex shrink-0 items-center',
        base: 'grid place-items-center rounded-full border border-soot/30 dark:border-ivory/30 bg-elevated motion-safe:transition-colors',
        dot: 'size-3/5 rounded-full scale-0 opacity-0 filter-(--motion-blur-out) motion-safe:transition-[scale,opacity,filter] motion-safe:duration-[280ms] motion-safe:ease-settle',
        wrapper: 'min-w-0 flex-1',
        icon: 'size-[1.2em] shrink-0',
    },
    variants: {
        size: checkbox.variants.size,
        variant: {
            list: {},
            card: { root: 'rounded-lg border border-soot/20 dark:border-ivory/20 p-3' },
        },
        indicator: {
            start: {},
            end: { container: 'order-last' },
            hidden: { root: 'items-center justify-center', wrapper: 'flex-none text-center' },
        },
        disabled: {
            true: { root: 'cursor-not-allowed opacity-50' },
            false: {
                root: 'cursor-pointer hover:border-(--field-focus)! has-focus-visible:border-(--field-focus)!',
                base: 'group-hover/radio:border-(--field-focus)! group-has-focus-visible/radio:border-(--field-focus)! group-hover/radio:opacity-75 group-has-focus-visible/radio:opacity-75',
            },
        },
        checked: {
            true: { base: 'border-(--field-focus)!', dot: 'scale-100 opacity-100 filter-none' },
        },
    },
    compoundVariants: [
        { checked: true, variant: 'card', class: { root: 'border-(--field-focus)! bg-(--field-focus)/10' } },
    ],
    defaultVariants: { size: 'md', variant: 'list', indicator: 'start', disabled: false },
})
