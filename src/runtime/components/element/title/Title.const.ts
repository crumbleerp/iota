import recipe from './Title.theme'

/** Title sizes available in Storybook. */
export const TITLE_SIZES = Object.keys(recipe.variants.size) as (keyof typeof recipe.variants.size)[]
