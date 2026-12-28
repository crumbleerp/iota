import { tv } from '@nuxt/ui/utils/tv'

/** Keep typography independent of heading rank and parent semantics. */
export default tv({
    slots: {
        root: 'min-w-0 wrap-anywhere',
        title: 'font-medium',
        description: 'block text-current/70',
    },
    variants: {
        size: {
            inherit: {},
            xs: { title: 'text-xs', description: 'text-xs' },
            sm: { title: 'text-sm', description: 'text-xs' },
            md: { title: 'text-lg tracking-tight', description: 'text-sm' },
            lg: { title: 'text-2xl tracking-tight', description: 'text-base' },
        },
        orientation: {
            horizontal: { root: 'flex flex-wrap items-baseline gap-x-1.5' },
            vertical: {},
        },
        compact: { true: { title: 'block' } },
        paired: { true: {} },
    },
    compoundVariants: [
        { orientation: 'vertical', paired: true, compact: false, class: { description: 'mt-1' } },
        { compact: true, size: 'xs', class: { title: 'leading-3.5', description: 'leading-3.5' } },
        { compact: true, size: 'sm', class: { title: 'leading-4', description: 'leading-4' } },
        { compact: true, size: 'md', class: { title: 'text-base/5', description: 'leading-5' } },
    ],
    defaultVariants: { size: 'md', orientation: 'vertical', compact: false },
})
