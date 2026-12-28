import theme from './ui.theme.ts'

/** Shared semantic colors in theme order. */
export const UI_COLORS = Object.keys(theme.variants.color) as (keyof typeof theme.variants.color)[]

/** Sizes supported by standard controls. */
export const UI_SIZES = Object.keys(theme.variants.size) as (keyof typeof theme.variants.size)[]

/** Supported layout axes. */
export const UI_ORIENTATIONS = ['horizontal', 'vertical'] as const

/** Default duration of a settling surface in milliseconds. */
export const MOTION_SETTLE = 280

/** Duration of a blocked dismissal in milliseconds. */
export const MOTION_FEEDBACK = 320

/** System preference used by scripted motion and custom carets. */
export const MOTION_QUERY = '(prefers-reduced-motion: reduce)'
