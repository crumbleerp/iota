import { tv } from '@nuxt/ui/utils/tv'

/** Overlap only adjacent borders. A filled control would cover the entire seam. */
export default tv({
    slots: { base: 'field-group inline-flex min-w-0 max-w-full isolate *:hover:not-disabled:z-1 *:focus-within:not-disabled:z-10' },
    variants: {
        orientation: {
            horizontal: { base: 'space-x-0' },
            vertical: { base: 'flex-col space-y-0' },
        },
    },
    defaultVariants: { orientation: 'horizontal' },
})
