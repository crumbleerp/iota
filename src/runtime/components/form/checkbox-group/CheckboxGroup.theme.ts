/** Keep item appearance in the shared Checkbox theme. */
export default {
    slots: {
        root: 'min-w-0',
        legend: 'mb-2',
        fieldset: 'min-w-0',
    },
    variants: {
        variant: {
            table: { item: 'cursor-pointer has-focus-visible:outline-none! motion-safe:ease-settle' },
        },
    },
    compoundVariants: [
        { variant: ['list', 'card'], class: { fieldset: 'gap-3' } },
    ],
}
