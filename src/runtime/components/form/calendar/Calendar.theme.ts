import { tv } from '@nuxt/ui/utils/tv'
import theme from '../../../ui.theme'
import indicator from '../../internal/indicator/Indicator.theme'

/** Keep controls still while the calendar pages crossfade in a shared grid. */
export default tv({
    slots: {
        base: '',
        root: 'grid min-w-0 max-w-full w-fit text-default tabular-nums',
        panel: 'grid col-start-1 row-start-1 min-w-0 gap-3 self-start',
        header: '@container flex items-center gap-0.5',
        heading: 'grid flex-1 min-w-0 text-center font-medium',
        headingLabel: 'col-start-1 row-start-1 whitespace-nowrap',
        body: 'relative grid min-w-0 overflow-x-auto',
        page: 'col-start-1 row-start-1 flex flex-col gap-5 sm:flex-row',
        grid: 'flex-1 select-none border-collapse outline-none',
        gridWeekDaysRow: 'grid grid-cols-7 gap-0.5 mb-1',
        headCell: 'p-0 text-xs font-medium text-muted leading-6',
        gridBody: 'grid gap-0.5',
        range: 'pointer-events-none absolute inset-y-0 rounded-lg opacity-0 data-filled:opacity-25',
        gridRow: 'relative self-center grid grid-cols-7 gap-0.5',
        cellWeek: 'grid place-items-center p-0 text-xs text-muted',
        cell: 'grid min-w-0 place-items-center p-0',
        cellTrigger: 'data-outside-view:opacity-40 data-unavailable:line-through data-today:font-bold data-today:not-data-selected:bg-current/10',
        hover: [indicator.surface, 'rounded-lg'],
        selection: 'absolute pointer-events-none start-0 top-0 opacity-0',
    },
    variants: {
        color: theme.variants.color,
        size: {
            xs: { panel: 'min-w-60 text-xs', cellTrigger: 'size-7' },
            sm: { panel: 'min-w-62 text-sm', cellTrigger: 'size-8 min-h-8' },
            md: { panel: 'min-w-72 text-sm', cellTrigger: 'size-9 min-h-9' },
            lg: { panel: 'min-w-74 text-base', cellTrigger: 'size-10 min-h-10' },
            xl: { panel: 'min-w-84 text-lg', cellTrigger: 'size-11 min-h-11' },
        },
        // The moving indicator samples the final fill before masking the selected button.
        single: { true: { cellTrigger: 'transition-none' } },
        fixed: {
            xs: { body: 'min-h-52' },
            sm: { body: 'min-h-58' },
            md: { body: 'min-h-64' },
            lg: { body: 'min-h-70' },
            xl: { body: 'min-h-76' },
        },
        weekNumbers: { true: { gridWeekDaysRow: 'grid-cols-8', gridRow: 'grid-cols-8' } },
        overview: { true: { grid: 'grid', gridRow: 'grid-cols-4', cellTrigger: 'w-full px-1', gridBody: 'h-full gap-2 auto-rows-fr' } },
    },
})
