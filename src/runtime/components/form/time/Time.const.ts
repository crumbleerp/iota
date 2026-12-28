import { Time } from '@internationalized/date'

/** Reuse a time after noon to make the hour cycle visible. */
export const TIME_START = new Time(14, 30)
/**
 *
 */
export const TIME_END = new Time(16, 45)

/** Let the locale choose the cycle unless explicitly overridden. */
export const TIME_CYCLES = [
    { label: 'Auto', value: 'auto' },
    { label: '12 h', value: '12' },
    { label: '24 h', value: '24' },
]
