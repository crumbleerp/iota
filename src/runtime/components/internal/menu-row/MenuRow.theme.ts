/** Only the original control moves. Its own variant supplies the surface. */
export default {
    row: 'relative min-w-0 rounded-lg before:pointer-events-none before:absolute before:inset-[var(--menu-inset,0px)] before:-z-10 before:rounded-[inherit] before:opacity-0 before:bg-soot/5 dark:before:bg-ivory/10 [&[data-drop]>[data-slot=item]]:bg-inverted/10 [&[data-drop]>span>[data-slot=item]]:bg-inverted/10 [&_[data-sort-control]]:cursor-grab [&_[data-sort-control]]:touch-manipulation [&_[data-sort-control]]:[-webkit-touch-callout:none] [&_[data-sort-control]]:select-none',
    lifted: 'z-50 motion-safe:transition-[left,right] duration-150 ease-settle isolate [&_[data-sort-control]]:cursor-grabbing before:opacity-100 before:backdrop-blur-xl has-[>.menu-current]:before:hidden has-[>[data-secondary-active]]:before:hidden has-[>span>.menu-current]:before:hidden has-[>span>[data-secondary-active]]:before:hidden',
}
