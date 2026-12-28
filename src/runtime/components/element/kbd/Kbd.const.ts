import recipe from './Kbd.theme'

/** Keyboard label sizes in display order. */
export const KBD_SIZES = Object.keys(recipe.variants.size) as (keyof typeof recipe.variants.size)[]

/** Keyboard label surfaces available in Storybook. */
export const KBD_VARIANTS = Object.keys(recipe.variants.variant) as (keyof typeof recipe.variants.variant)[]

/** Named keys with a fixed keyboard glyph. */
export const KBD_LABELS: Record<string, string> = {
    win: '⊞', command: '⌘', shift: '⇧', control: '⌃', option: '⌥', enter: '↵',
    delete: '⌦', backspace: '⌫', escape: 'Esc', tab: '⇥', capslock: '⇪',
    arrowup: '↑', arrowright: '→', arrowdown: '↓', arrowleft: '←',
    pageup: '⇞', pagedown: '⇟', home: '↖', end: '↘', space: 'Space',
}

/** Modifier labels for Apple and other keyboards. */
export const KBD_MODIFIERS = {
    meta: { apple: '⌘', other: 'Ctrl' },
    ctrl: { apple: '⌃', other: 'Ctrl' },
    alt: { apple: '⌥', other: 'Alt' },
}

/** Normalize shortcut names and visible glyphs to KeyboardEvent.key. */
export const KBD_KEYS = new Map(Object.entries({
    ...Object.fromEntries(Object.entries(KBD_LABELS).map(([name, glyph]) => [glyph.toLowerCase(), name])),
    command: 'meta', win: 'meta', option: 'alt', ctrl: 'control', esc: 'escape',
    space: ' ', return: 'enter', del: 'delete',
}))
