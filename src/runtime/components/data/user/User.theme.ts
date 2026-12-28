import { tv } from '@nuxt/ui/utils/tv'

/** Let the caption wrap while the portrait keeps its size. */
export default tv({
    slots: {
        root: 'inline-flex max-w-full min-w-0 items-center',
        wrapper: 'min-w-0 max-w-full',
        avatar: 'shrink-0',
        name: '',
        description: '',
        extras: 'inline-flex flex-wrap items-center gap-1.5',
    },
    variants: {
        interactive: { false: { root: 'text-default' } },
        orientation: {
            horizontal: { root: 'text-start' },
            vertical: { root: 'flex-col text-center' },
        },
        size: {
            '3xs': { root: 'gap-1' },
            '2xs': { root: 'gap-1.5' },
            xs: { root: 'gap-1.5' },
            sm: { root: 'gap-2' },
            md: { root: 'gap-2.5' },
            lg: { root: 'gap-3' },
            xl: { root: 'gap-3' },
            '2xl': { root: 'gap-3.5' },
            '3xl': { root: 'gap-4' },
        },
    },
})
