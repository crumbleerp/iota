import { tv } from '@nuxt/ui/utils/tv'

/** The overlay supplies the frame. Only the card body scrolls. */
export default tv({
    slots: {
        root: 'card-embedded flex min-h-0 w-full flex-auto flex-col rounded-none border-0 bg-transparent',
        header: 'flex shrink-0 items-start gap-2',
        wrapper: 'min-w-0 flex-1',
        actions: 'ms-auto flex shrink-0 items-center gap-2',
        body: 'min-h-0 flex-1 overflow-y-auto overscroll-contain',
        footer: 'flex shrink-0 flex-wrap items-center justify-end gap-2',
    },
    variants: {
        custom: { true: { body: 'p-0 sm:p-0' } },
    },
})
