import type { Menu } from '../../navigation/menu/Menu.types'
import type { Popover } from '../popover/Popover.types'
import type { DropdownMenuProps } from '@nuxt/ui'

/** Shared options for menus opened from buttons or contextual zones. */
export namespace Dropdown {
    /** Panel configuration and navigation behavior. */
    export type Props = Omit<Menu.Props, 'items'> & Popover.Props & {
        content?: DropdownMenuProps['content']
        section?: number
        sub?: boolean
        autofocus?: boolean
    }
}
