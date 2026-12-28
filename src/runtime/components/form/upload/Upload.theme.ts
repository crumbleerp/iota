import { tv } from '@nuxt/ui/utils/tv'
import ui from '../../../ui.theme'

/** File picker surface and responsive preview layout. */
export default tv({
    slots: {
        root: 'grid w-full min-w-0 grid-cols-1',
        base: 'flex min-w-0 flex-col items-center motion-safe:transition motion-safe:duration-300 motion-safe:ease-settle',
        trigger: '',
        area: 'absolute! inset-0 size-full rounded-inherit',
        list: 'w-full min-w-0',
        wrapper: 'flex min-w-0 flex-col items-center gap-4 text-center text-default',
        pocket: 'relative grid h-16 w-24 place-items-end justify-items-center',
        sheet: 'absolute bottom-0 flex h-14 w-11.5 origin-bottom items-center justify-center rounded-lg motion-safe:transition-transform motion-safe:duration-400 motion-safe:ease-settle',
        left: '-translate-x-2 -rotate-20 opacity-45 group-hover/pocket:-translate-x-3.5 group-hover/pocket:-rotate-30 group-has-focus-visible/pocket:-translate-x-3.5 group-has-focus-visible/pocket:-rotate-30',
        right: 'translate-x-2 rotate-20 opacity-70 group-hover/pocket:translate-x-3.5 group-hover/pocket:rotate-30 group-has-focus-visible/pocket:translate-x-3.5 group-has-focus-visible/pocket:rotate-30',
        front: '-translate-y-1.5 border-2 border-ivory dark:border-charcoal group-hover/pocket:-translate-y-3 group-has-focus-visible/pocket:-translate-y-3',
        files: 'relative grid w-full min-w-0 content-start gap-2 text-default motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-settle',
        file: '',
        body: 'relative items-center gap-2 p-2 sm:p-2',
        caption: 'flex-nowrap items-center gap-2',
        edit: 'shrink-0',
        bytes: 'text-xs',
        name: 'truncate text-sm',
        trailing: 'm-0',
        actions: 'relative mb-4',
    },
    variants: {
        color: Object.fromEntries(Object.entries(ui.variants.color).map(([color, tone]) => [color, {
            base: ui.foreground[color as keyof typeof ui.foreground],
            sheet: color === 'primary' ? [tone.base, 'dark:bg-veil'] : tone.base,
        }])) as Record<keyof typeof ui.foreground, { base: string, sheet: string | string[] }>,
        variant: {
            area: {
                base: 'relative isolate overflow-hidden rounded-xl border border-soot/15 dark:border-ivory/15 bg-elevated',
                trigger: 'relative w-full px-3',
            },
            button: { base: 'items-start' },
        },
        interactive: { true: {} },
        dragging: {
            true: {
                base: 'border-current dark:border-current bg-current/10 motion-safe:scale-102',
                left: '-translate-x-3.5 -rotate-30',
                right: 'translate-x-3.5 rotate-30',
                front: '-translate-y-3',
            },
        },
        size: {
            xs: { trigger: 'py-4', pocket: 'scale-75' },
            sm: { trigger: 'py-5', pocket: 'scale-90' },
            md: { trigger: 'pt-7 pb-6' },
            lg: { trigger: 'py-9', pocket: 'scale-110' },
            xl: { trigger: 'py-11', pocket: 'scale-125' },
        },
        layout: {
            list: { files: 'grid-cols-1' },
            grid: { files: 'grid-cols-2', body: 'flex-col text-center', caption: 'w-full justify-center', edit: 'absolute start-1 top-1', trailing: 'absolute! end-1 top-1' },
        },
        highlight: { true: { base: 'border-current dark:border-current bg-current/10' } },
        disabled: { true: { base: 'opacity-50' } },
        inside: {
            true: { files: 'px-3 data-filled:pb-3', file: 'bg-transparent' },
            false: { files: 'data-filled:pt-3', file: 'border-soot/15 dark:border-ivory/15' },
        },
    },
    compoundVariants: [
        { variant: 'area', interactive: true, class: { trigger: 'pointer-events-none' } },
        { inside: true, interactive: true, class: { list: 'pointer-events-none **:enabled:pointer-events-auto **:link:pointer-events-auto' } },
        { variant: 'area', interactive: true, disabled: false, class: { base: 'group/pocket hover:border-current dark:hover:border-current has-focus-visible:border-current dark:has-focus-visible:border-current' } },
    ],
})
