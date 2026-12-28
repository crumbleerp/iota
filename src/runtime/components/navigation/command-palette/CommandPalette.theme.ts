import { tv } from '@nuxt/ui/utils/tv'

/** The palette owns spacing, while controls and menu entries own their visuals. */
export default tv({
    slots: {
        root: 'flex min-h-0 min-w-0 flex-col',
        header: 'flex shrink-0 items-center gap-1 p-2',
        input: 'min-w-0 flex-1 field-engaged:border-transparent',
        list: 'isolate min-h-0 max-h-[min(22rem,50dvh)] overscroll-contain',
        row: 'px-1 py-0.5',
        label: 'px-2 pt-2 pb-1 text-xs text-muted',
        empty: 'px-4 py-8 text-center text-sm text-muted',
        footer: 'flex flex-wrap items-center gap-3 p-3 text-xs text-muted',
    },
})
