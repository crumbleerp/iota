import theme from '../../../ui.theme.ts'

/** Apply shared control metrics after Nuxt UI resolves the form and group size. */
export default {
    slots: {
        root: 'field-edge w-full min-w-0 rounded-(--control-radius) border border-transparent transition-colors duration-200 ease-settle text-soot/60 dark:text-ivory/60 field-disabled:cursor-not-allowed field-disabled:opacity-60 motion-reduce:transition-none',
        base: 'field-native -my-px min-w-0 flex-1 placeholder:text-soot/65 dark:placeholder:text-ivory/65',
        leading: 'static order-first gap-1 text-default',
        trailing: 'static gap-1 text-default',
        leadingIcon: 'text-default',
        trailingIcon: 'text-default',
    },
    variants: {
        fieldGroup: {
            horizontal: { root: ['flex-1', theme.join.horizontal] },
            vertical: { root: theme.join.vertical },
        },
        size: {
            xs: { root: theme.variants.size.xs.base, leading: 'me-0.5 -my-px', trailing: '-my-px' },
            sm: { root: theme.variants.size.sm.base, leading: '-my-px', trailing: '-my-px' },
            md: { root: theme.variants.size.md.base },
            lg: { root: theme.variants.size.lg.base },
            xl: { root: theme.variants.size.xl.base },
        },
    },
    compoundVariants: [
        { variant: 'outline' as const, class: { root: 'bg-elevated dark:bg-elevated border-current text-soot/30 dark:text-ivory/30' } },
        { variant: 'soft' as const, class: { root: 'bg-elevated dark:bg-elevated' } },
        { variant: 'subtle' as const, class: { root: 'bg-elevated dark:bg-elevated border-current text-soot/15 dark:text-ivory/15' } },
        { variant: 'ghost' as const, class: { root: 'bg-transparent field-engaged:bg-elevated' } },
        { variant: 'none' as const, class: { root: 'bg-transparent' } },
        {
            class: {
                base: 'p-0 rounded-none text-default outline-0 focus-visible:outline-0 bg-transparent hover:bg-transparent focus:bg-transparent disabled:bg-transparent',
                leading: 'p-0',
                trailing: 'p-0',
            },
        },
        ...theme.fields.flatMap(({ color, tone }) => [
            { color, class: { root: [tone, 'field-engaged:border-current field-engaged:text-(color:--field-focus)'] } },
            { color, highlight: true, class: { root: 'border-(color:--field-focus) text-(color:--field-focus) dark:text-(color:--field-focus)' } },
        ]),
    ],
}
