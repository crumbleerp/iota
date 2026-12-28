import { tv } from '@nuxt/ui/utils/tv'

/** Only the group controls how adjacent choices meet. */
export default tv({
    slots: {
        root: 'min-w-0',
        legend: 'mb-2',
        list: 'flex min-w-0 gap-3',
        item: 'min-w-0',
    },
    variants: {
        orientation: {
            vertical: { list: 'flex-col' },
            horizontal: { list: 'flex-row', item: 'flex-auto' },
        },
        variant: {
            list: {},
            card: {},
            table: { list: 'gap-0', item: 'relative hover:z-10 focus-within:z-10 has-checked:z-10' },
        },
    },
    compoundVariants: [
        { variant: 'table', orientation: 'vertical', class: { item: 'not-first:-mt-px not-first:rounded-t-none not-last:rounded-b-none' } },
        { variant: 'table', orientation: 'horizontal', class: { item: 'not-first:-ms-px not-first:rounded-s-none not-last:rounded-e-none' } },
    ],
})
