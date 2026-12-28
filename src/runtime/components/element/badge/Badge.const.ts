import recipe from './Badge.theme'

/** All available badge surfaces in display order. */
export const BADGE_VARIANTS = Object.keys(recipe.variants.variant) as (keyof typeof recipe.variants.variant)[]

/** Inset in CSS pixels for the second point of the entry ray. */
export const BADGE_INSET = 4

/** Exit keyframes with progressively softer corners. */
export const BADGE_EXIT = [
    { offset: 0, scale: 1, opacity: 1, spread: 0 },
    { offset: 0.09, scale: 0.98, opacity: 1, spread: 4 },
    { offset: 0.26, scale: 0.82, opacity: 1, spread: 10 },
    { offset: 0.53, scale: 0.43, opacity: 0.96, spread: 18 },
    { offset: 0.79, scale: 0.12, opacity: 0.64, spread: 27 },
    { offset: 1, scale: 0, opacity: 0, spread: 32 },
]
