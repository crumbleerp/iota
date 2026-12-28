import global from '../../../ui.theme'

/** Resting and pressed variants shared by standalone and grouped toggles. */
export const TOGGLE_DEFAULTS = {
    variant: 'ghost',
    activeVariant: 'soft',
    activeColor: global.defaultVariants.color,
} as const
