/** Keep long page lists scrollable within the available space. */
export default {
    root: 'flex w-full max-w-full min-w-0 overflow-x-auto',
    item: 'overflow-visible tabular-nums transition-none',
    ellipsis: 'inline-flex shrink-0 items-center justify-center text-muted px-1',
    selection: 'pointer-events-none absolute start-0 top-0 opacity-0',
}
