import global from '../../../ui.theme.ts'

/** Keep Nuxt form behavior and apply Iota control colors and motion. */
export default {
    slots: {
        root: 'group/checkbox min-w-0 has-focus-visible:outline-none! motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-settle',
        container: 'shrink-0',
        base: 'relative rounded-sm border border-soot/30 bg-elevated dark:border-ivory/30 ring-0! outline-none! motion-safe:transition motion-safe:duration-200 motion-safe:ease-settle enabled:group-hover/checkbox:opacity-75 enabled:focus-visible:opacity-75 enabled:active:scale-90',
        indicator: 'absolute inset-0',
        wrapper: 'min-w-0',
        label: 'text-default',
        description: 'mt-0.5 text-sm text-inherit',
    },
    variants: {
        size: {
            xs: { base: 'size-4', container: 'h-4' },
            sm: { base: 'size-4.5', container: 'h-5', wrapper: 'text-sm' },
            md: { base: 'size-5', container: 'h-6', wrapper: 'text-base' },
            lg: { base: 'size-5.5', container: 'h-7', wrapper: 'text-lg' },
            xl: { base: 'size-6', container: 'h-7', wrapper: 'text-xl' },
        },
        variant: {
            card: { root: 'rounded-lg border-soot/20 dark:border-ivory/20' },
        },
        disabled: {
            true: { root: 'opacity-50 cursor-not-allowed' },
            false: { base: 'cursor-pointer', label: 'cursor-pointer' },
        },
    },
    compoundVariants: [
        { variant: 'card', disabled: false, class: { root: 'cursor-pointer' } },
        ...global.fields.map(({ color, tone }) => ({
            color,
            class: {
                root: tone,
                indicator: global.variants.color[color].base,
                base: 'data-[state=checked]:border-0 data-[state=indeterminate]:border-0 enabled:group-hover/checkbox:border-(--field-focus)! enabled:focus-visible:border-(--field-focus)!',
            },
        })),
        { highlight: true, class: { base: 'border-(--field-focus)!' } },
        { variant: 'card', disabled: false, class: { root: 'hover:border-(--field-focus)! has-focus-visible:border-(--field-focus)!' } },
        { indicator: 'hidden', class: { root: 'rounded-lg border border-soot/20 dark:border-ivory/20 has-aria-checked:border-(--field-focus)! has-focus-visible:border-(--field-focus)!' } },
    ],
}
