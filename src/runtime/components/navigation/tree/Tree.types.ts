import type { Menu } from '../menu/Menu.types'

/** Contracts for hierarchical navigation. */
export declare namespace Tree {
    /** Use a unique value for nodes with repeated labels. */
    export interface Item extends Pick<Menu.Item, 'label' | 'value' | 'icon' | 'activeIcon' | 'description' | 'disabled' | 'avatar' | 'badge' | 'kbds' | 'chip' | 'tooltip' | 'drag' | 'class' | 'onSelect'> {
        children?: Item[]
        defaultExpanded?: boolean
        onToggle?: (event: Event) => void
        [field: string]: unknown
    }
}
