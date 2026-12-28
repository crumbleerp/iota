/** Preserve Nuxt's label and message structure on both Iota surfaces. */
export default {
    slots: {
        root: 'min-w-0 text-default',
        wrapper: 'min-w-0',
        labelWrapper: 'gap-3',
        label: 'font-medium text-default',
        description: 'mt-1 text-inherit',
        hint: 'empty:hidden font-mono text-xs text-soot/75 dark:text-ivory/75',
        help: 'mt-0 text-soot/75 dark:text-ivory/75',
        error: 'mt-0 text-rose-800 dark:text-petal',
        container: 'min-w-0',
    },
    variants: {
        orientation: {
            horizontal: { root: 'grid grid-cols-1 items-baseline gap-2 sm:grid-cols-2 sm:gap-6' },
            vertical: { container: 'mt-2 has-[.slider-control]:mt-0' },
        },
    },
}
