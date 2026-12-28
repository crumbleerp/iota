import recipe from './Card.theme'

/** Card variants available in Storybook. */
export const CARD_VARIANTS = Object.keys(recipe.variants.variant) as (keyof typeof recipe.variants.variant)[]
