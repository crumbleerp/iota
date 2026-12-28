import { tv } from '@nuxt/ui/utils/tv'

/** Place the step controls inside the Field surface. */
export default tv({
    slots: {
        root: '',
        editor: 'grid w-full min-w-0 items-center',
        base: 'w-full min-w-0',
        increment: 'flex justify-center',
        decrement: 'flex justify-center',
        button: 'min-h-0 p-0 rounded-lg',
    },
    variants: {
        orientation: {
            horizontal: {
                editor: 'flex gap-1',
                base: 'text-center',
                increment: 'order-last',
                decrement: 'order-first',
                button: 'size-7',
            },
            vertical: {
                editor: 'grid-flow-col grid-rows-2',
                base: 'row-span-2',
                increment: 'row-start-1 col-start-2 justify-end',
                decrement: 'row-start-2 col-start-2 justify-end',
                button: 'h-4 w-7 aspect-auto',
            },
        },
        size: {
            xs: { button: 'text-xs' },
            sm: { button: 'text-sm' },
            md: {},
            lg: {},
            xl: {},
        },
    },
    compoundVariants: [
        { orientation: 'horizontal', size: 'xs', class: { button: 'size-5' } },
        { orientation: 'vertical', size: 'xs', class: { button: 'h-3' } },
        { orientation: 'vertical', size: 'sm', class: { button: 'h-3.5' } },
    ],
    defaultVariants: { size: 'md' },
})
