import dark from '../../../assets/symbol-light.svg?url'
import light from '../../../assets/symbol.svg?url'

/** Contrast the Iota mark with the inverted avatar background. */
export const AVATAR_MARK = { light, dark }

/** Image and fallback sizes in ascending order. */
export const AVATAR_SIZES = ['3xs', '2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'] as const

/** Interaction attributes owned by the avatar surface, including external tooltip triggers. */
export const AVATAR_TRIGGER = ['tabindex', 'aria-describedby', 'aria-disabled', 'onPointerenter', 'onPointerleave', 'onFocus', 'onBlur', 'onKeydown', 'onClick']
