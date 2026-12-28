import recipe from './NotificationGroup.theme'

/** Supported viewport anchors. */
export const NOTIFICATION_POSITIONS = Object.keys(recipe.variants.position) as (keyof typeof recipe.variants.position)[]

/** Maximum number of simultaneously visible messages. */
export const NOTIFICATION_MAX = 5
