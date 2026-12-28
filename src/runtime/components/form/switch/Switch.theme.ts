import global from '../../../ui.theme.ts'

/** Nuxt owns the thumb travel and press geometry for each size and direction. */
export default {
    slots: {
        root: 'group/toggle min-w-0',
        container: 'shrink-0',
        base: 'outline-none! ring-0! switch-track bg-soot/20! dark:bg-ivory/25! duration-300 ease-settle motion-reduce:transition-none enabled:group-hover/toggle:border-(--field-focus) enabled:focus-visible:border-(--field-focus)',
        thumb: 'relative before:bg-ivory dark:before:bg-soot bg-transparent shadow-none duration-300 ease-settle',
        icon: 'size-3/4 text-soot! dark:text-ivory! duration-150 ease-settle motion-reduce:transition-none',
        wrapper: 'ms-3 min-w-0',
        description: 'mt-0.5 text-sm text-inherit',
    },
    variants: {
        size: {
            xs: { container: 'h-4', wrapper: 'text-xs' },
            sm: { container: 'h-5', wrapper: 'text-sm' },
            md: { container: 'h-6', wrapper: 'text-base' },
            lg: { container: 'h-7', wrapper: 'text-lg' },
            xl: { container: 'h-7', wrapper: 'text-xl' },
        },
        disabled: {
            true: { root: 'opacity-50' },
            false: { base: 'cursor-pointer', label: 'cursor-pointer' },
        },
        loading: { true: { icon: 'animate-none', base: 'cursor-wait!', root: 'opacity-100!' } },
        color: {
            primary: { base: 'text-aster' },
            secondary: { base: 'text-veil' },
            neutral: { base: 'text-soot dark:text-ivory' },
            success: { base: 'text-jade' },
            warning: { base: 'text-marigold' },
            info: { base: 'text-azure' },
            error: { base: 'text-poppy' },
        },
    },
    compoundVariants: [
        ...global.fields.map(({ color, tone }) => ({ color, class: { root: tone } })),
        { highlight: true, class: { base: 'border-(--field-focus)!' } },
    ],
}
