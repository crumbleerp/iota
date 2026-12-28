import { CalendarDateTime } from '@internationalized/date'

/** Afternoon release window for the locale and precision examples. */
export const DATETIME_START = new CalendarDateTime(2026, 12, 14, 14, 30)
/**
 *
 */
export const DATETIME_END = DATETIME_START.add({ days: 1, hours: 2 })
