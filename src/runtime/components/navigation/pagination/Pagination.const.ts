/** Navigation controls in reading order. */
export const PAGINATION_CONTROLS = ['first', 'prev', 'next', 'last'] as const

/** Directional glyphs for the default controls. */
export const PAGINATION_ICONS = {
    first: 'chevrons-left',
    prev: { name: 'chevron', state: 'left' },
    next: { name: 'chevron', state: 'right' },
    last: 'chevrons-right',
} as const
