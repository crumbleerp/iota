import popover from '../popover/Popover.theme.ts'

/** Iota styling for Nuxt UI Tooltip. */
export default {
    slots: {
        ...popover.slots,
        content: `${popover.slots.content} overlay-tooltip h-auto max-w-xs rounded-md border-0 bg-(--popup-surface) px-3 py-1.5 text-inverted shadow-sm`,
        text: 'whitespace-normal wrap-anywhere',
    },
}
