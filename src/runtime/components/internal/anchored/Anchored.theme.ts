import { tv } from '@nuxt/ui/utils/tv'
import popover from '../../overlay/popover/Popover.theme'

/** Reuse the popup shell for every level. */
export default tv({
    slots: {
        content: [popover.slots.content, 'fixed! z-50 outline-hidden flex max-w-popup flex-col'],
        body: 'flex min-h-0 flex-col overflow-clip rounded-inherit',
        arrow: popover.slots.arrow,
        tip: 'popup-tip pointer-events-none absolute',
    },
    variants: {
        kind: {
            popover: { body: 'overflow-y-auto' },
            dropdown: { content: 'min-w-32' },
            tooltip: { body: 'flex-row items-center gap-2' },
        },
    },
})
