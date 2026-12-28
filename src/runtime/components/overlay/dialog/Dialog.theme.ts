import theme from '../../../ui.theme.ts'

const { overlay } = theme

/** Iota styling for Nuxt UI Modal. */
export default {
    slots: {
        content: `${overlay.surface} dialog-panel overflow-hidden divide-y-0`,
        header: 'shrink-0',
        body: 'min-h-0 overflow-y-auto overscroll-contain',
        title: overlay.title,
        close: overlay.close,
        wrapper: 'min-w-0 pe-8 wrap-anywhere',
        footer: 'shrink-0 flex-wrap justify-end gap-2',
    },
    variants: {
        overlay: { true: { overlay: overlay.backdrop } },
        fullscreen: { false: { content: 'dialog-bounds rounded-xl ring-0' } },
        scrollable: { true: { overlay: 'overflow-hidden' } },
        transition: { true: { overlay: 'dialog-backdrop motion-reduce:animate-none' } },
    },
    compoundVariants: [
        { transition: true, fullscreen: false, class: { content: 'overlay-dialog' } },
        {
            transition: true, fullscreen: true,
            class: {
                content: 'data-[state=open]:animate-[fade-in_200ms_linear] data-[state=closed]:animate-[fade-out_200ms_linear] motion-reduce:animate-none',
            },
        },
    ],
}
