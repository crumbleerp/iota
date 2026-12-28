import progress from '../progress/Progress.theme.ts'

/** Match the single progress track, with a separate rounded fill for each value. */
export default {
    slots: {
        root: 'progress-group min-w-0 gap-3',
        base: 'shrink-0 bg-transparent',
        segment: 'min-h-0 min-w-0 duration-300 ease-settle',
        indicator: 'rounded-full motion-safe:transition-colors duration-300 ease-settle',
        status: progress.slots.status,
        list: 'min-w-0 gap-2 text-default',
        item: 'gap-2',
        itemLabel: 'whitespace-normal wrap-anywhere',
        itemTrailing: 'font-mono tabular-nums text-muted',
    },
}
