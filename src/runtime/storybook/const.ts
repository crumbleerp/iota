import button from '../components/element/button/Button.theme'
import field from '../components/form/field/Field.theme'
import global from '../ui.theme'

/** Button treatments shared by action and navigation stories. */
export const BUTTON_VARIANTS = Object.keys(button.variants.variant) as (keyof typeof button.variants.variant)[]

/** Text control treatments available in stories. */
export const FIELD_VARIANTS = field.compoundVariants.flatMap(item => 'variant' in item && item.variant ? [item.variant] : [])

/** Focus colors available in text control stories. */
export const FIELD_COLORS = global.fields.map(item => item.color)
