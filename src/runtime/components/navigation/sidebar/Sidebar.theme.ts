import { tv } from '@nuxt/ui/utils/tv'

/** Layout boundaries shared by the docked and floating panels. */
export default tv({
    slots: {
        root: 'isolate flex h-full min-h-0 w-full min-w-0 bg-default text-default',
        panel: 'relative flex min-h-0 shrink-0 flex-col bg-elevated',
        header: 'flex h-15 shrink-0 items-center overflow-hidden whitespace-nowrap py-3 ps-3 pe-3.5',
        caption: 'shrink-0 motion-safe:transition-[opacity,filter] motion-safe:duration-(--motion-blur-duration) motion-safe:ease-out',
        body: 'min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain',
        footer: 'flex h-16 shrink-0 items-center gap-2 overflow-hidden whitespace-nowrap p-4',
        content: 'flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden',
        toolbar: 'flex shrink-0 items-center gap-2 p-3',
        page: 'min-h-0 flex-1 overflow-auto',
        resize: 'absolute inset-y-3 z-10 flex w-3 touch-none cursor-ew-resize items-center justify-center rounded-full text-transparent interact:text-default active:text-default',
    },
    variants: {
        inline: {
            true: { content: 'grid grid-rows-[auto_minmax(0,1fr)] grid-cols-1', page: 'col-start-1 row-start-2' },
        },
        right: {
            true: { root: 'flex-row-reverse', resize: 'left-0 -translate-x-1/2', toolbar: 'flex-row-reverse' },
            false: { resize: 'right-0 translate-x-1/2' },
        },
        floating: {
            true: { panel: 'rounded-2xl border border-current/15', toolbar: 'mt-3 min-h-15' },
        },
        inset: {
            true: { content: 'rounded-2xl border border-current/15 bg-elevated' },
        },
        collapsed: {
            true: { panel: 'motion-safe:delay-[calc(var(--motion-blur-duration)*0.65)]', header: 'px-3.5', caption: 'pointer-events-none opacity-0 filter-(--motion-blur-out)' },
            false: { caption: 'motion-safe:delay-[110ms]' },
        },
        resizing: {
            true: { root: 'cursor-ew-resize select-none' },
        },
        ready: {
            true: {},
        },
    },
    compoundVariants: [
        { ready: true, resizing: false, class: { panel: 'motion-safe:transition-[width] motion-safe:duration-[280ms] motion-safe:ease-settle' } },
        { floating: true, right: false, class: { panel: 'my-3 ml-3' } },
        { floating: true, right: true, class: { panel: 'my-3 mr-3' } },
        { floating: false, inset: true, class: { panel: 'bg-transparent' } },
        { inset: true, class: { content: 'm-3' } },
    ],
})
