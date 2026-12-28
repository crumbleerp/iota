import theme from '../../../ui.theme.ts'

const { overlay } = theme

/** Iota styling for Nuxt UI Popover. */
export default {
    slots: { content: overlay.popup, arrow: overlay.arrow },
}
