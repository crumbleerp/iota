import { tv } from '@nuxt/ui/utils/tv'

/** Fullscreen workspace with a reserved crop area between the floating controls. */
export default tv({
    slots: {
        root: 'relative isolate flex h-full min-w-0 flex-col gap-3 overflow-hidden bg-soot p-3 sm:gap-5 sm:p-5',
        background: 'pointer-events-none absolute inset-0 -z-10 size-full scale-110 object-cover opacity-50 blur-3xl',
        header: 'relative z-10 order-first flex min-w-0 shrink-0 items-center justify-between gap-2',
        workspace: 'contents',
        stage: 'grid min-h-0 min-w-0 flex-1 place-items-center',
        canvas: 'absolute inset-0 z-0 size-full select-none outline-hidden focus-visible:bg-ivory/10',
        panel: 'relative z-10 @container grid w-full max-w-2xl min-h-66 shrink-0 grid-cols-1 content-end gap-2 self-center',
        bar: 'px-3 py-2 sm:px-3 sm:py-2',
        body: 'p-4 sm:p-4',
        history: 'flex min-w-0 items-center gap-1',
        controls: 'col-start-1 row-start-1 grid grid-cols-1 items-center gap-4 min-w-0',
        strip: 'bg-default self-start',
        transforms: 'flex items-center gap-1 rounded-lg bg-default p-1',
        row: 'flex min-w-0 items-center gap-1 rounded-xl bg-elevated p-1',
        tools: 'flex min-w-0 flex-wrap items-center justify-center gap-1 @lg:justify-between',
        group: 'grid w-full min-w-max grid-flow-col auto-cols-fr gap-0.5 @md:gap-1',
        trigger: 'h-9 w-full min-w-8 aspect-auto justify-center px-0.5 py-1 @md:px-1',
        filter: 'w-16 px-1',
        preview: 'mx-auto h-7 w-14 rounded-md',
        actions: 'flex items-center justify-between gap-1 pe-1',
        dimensions: '',
    },
    variants: {
        compact: {
            true: {
                root: 'grid grid-flow-col grid-cols-2 grid-rows-1 gap-2 p-2 sm:gap-2 sm:p-2',
                panel: 'min-h-0',
                stage: 'col-start-1 row-start-1',
                workspace: 'relative flex min-w-0 flex-col justify-between gap-2 col-start-2 row-start-1 min-h-0 overflow-y-auto',
            },
        },
        crop: { true: { canvas: 'touch-none cursor-grab active:cursor-grabbing' } },
        disabled: { true: { canvas: 'pointer-events-none' } },
    },
})
