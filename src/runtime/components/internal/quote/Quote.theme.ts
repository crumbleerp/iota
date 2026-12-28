import { tv } from '@nuxt/ui/utils/tv'

/** Align the quotation mark with the first line of prose. */
export default tv({
    slots: {
        container: 'flex items-start gap-3 text-base leading-relaxed',
        mark: 'mt-1 shrink-0 text-muted',
        message: 'min-w-0 space-y-2',
    },
})
