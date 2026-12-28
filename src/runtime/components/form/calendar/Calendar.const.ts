import { CalendarDate } from '@internationalized/date'

/** Stable starting date for the calendar examples. */
export const CALENDAR_START = new CalendarDate(2026, 12, 14)

/** Selection styles supported by the date grid. */
export const CALENDAR_VARIANTS = ['solid', 'outline', 'soft', 'subtle'] as const

/** Presets count the current day in the requested interval. */
export const CALENDAR_PRESETS = [
    { label: 'Last 7 days', days: 7 },
    { label: 'Last 14 days', days: 14 },
    { label: 'Last 30 days', days: 30 },
    { label: 'Last 3 months', months: 3 },
    { label: 'Last 6 months', months: 6 },
    { label: 'Last year', months: 12 },
]

/** Order of calendar views from most to least precise. */
export const CALENDAR_VIEWS = ['day', 'month', 'year'] as const

/** Use the next smaller control size for the compact grid. */
export const CALENDAR_SIZES = { xs: 'xs', sm: 'xs', md: 'sm', lg: 'sm', xl: 'md' } as const
