import type { LOCATIONS } from './Popover.utils'
import type { PopoverProps } from '@nuxt/ui'

/** Shared ownership, placement and interaction options for anchored panels. */
export namespace Popover {
    /** Options inherited by all anchored controls. */
    export interface Props {
        morph?: string
        open?: boolean
        defaultOpen?: boolean
        mode?: PopoverProps['mode'] | 'context'
        openDelay?: number
        closeDelay?: number
        enableTouch?: boolean
        modal?: boolean
        dismissible?: boolean
        portal?: PopoverProps['portal']
        reference?: PopoverProps['reference']
        location?: typeof LOCATIONS[number]
        arrow?: PopoverProps['arrow']
        text?: string
    }
}
