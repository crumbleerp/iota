import { tv } from '@nuxt/ui/utils/tv'

/** Arrange square Fields while leaving their appearance and interaction to Field. */
export default tv({
    slots: {
        root: 'inline-flex max-w-full items-center gap-2 aria-busy:cursor-wait motion-safe:aria-busy:animate-pulse aria-busy:**:cursor-wait',
        cell: 'p-0',
        base: 'w-full text-center font-medium tabular-nums',
        separator: 'shrink-0 text-muted',
    },
    variants: {
        size: {
            xs: { root: 'gap-1', cell: 'size-7' },
            sm: { root: 'gap-1.5', cell: 'size-9' },
            md: { cell: 'size-11' },
            lg: { cell: 'size-13' },
            xl: { cell: 'size-15' },
        },
    },
    defaultVariants: { size: 'md' },
})
