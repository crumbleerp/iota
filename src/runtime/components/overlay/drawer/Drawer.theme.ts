import theme from '../../../ui.theme.ts'

const { overlay } = theme

/** Iota styling for Nuxt UI Drawer. */
export default {
    slots: {
        overlay: overlay.backdrop,
        content: `${overlay.surface} drawer-panel`,
        handle: 'cursor-grab active:cursor-grabbing !bg-current/40',
        title: overlay.title,
        container: 'p-5 sm:p-6',
        footer: 'gap-2',
    },
    compoundVariants: [
        { inset: true, class: { content: 'rounded-xl' } },
        { inset: false, direction: 'bottom', class: { content: 'rounded-t-xl' } },
        { inset: false, direction: 'top', class: { content: 'rounded-b-xl' } },
        { inset: false, direction: 'left', class: { content: 'rounded-r-xl' } },
        { inset: false, direction: 'right', class: { content: 'rounded-l-xl' } },
    ],
}
