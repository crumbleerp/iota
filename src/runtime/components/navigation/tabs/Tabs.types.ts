import type { Menu } from '../menu/Menu.types'

/** Tab definitions shared by the component and its examples. */
export declare namespace Tabs {
    /** A stable panel key, its navigation control and optional named content. */
    export interface Item extends Pick<Menu.Item, 'aria-label' | 'label' | 'icon' | 'activeIcon' | 'disabled' | 'avatar' | 'badge' | 'kbds' | 'chip' | 'tooltip' | 'class' | 'onSelect'> {
        drag?: Pick<Menu.Drag, 'move'>
        value?: string | number
        content?: string
        slot?: string
        [key: string]: unknown
    }
}
