import type recipe from './Accordion.theme'
import type { Menu } from '../../navigation/menu/Menu.types'
import type { VNode } from 'vue'

/** Disclosure items and scoped slots for UIAccordion. */
export declare namespace Accordion {
    /** Supply a stable value for lists that can change order. */
    export interface Item extends Pick<Menu.Item, 'avatar' | 'badge' | 'kbds' | 'chip' | 'tooltip' | 'checkbox'> {
        drag?: Pick<Menu.Drag, 'move'>
        value?: string
        label?: string
        description?: string
        content?: string
        icon?: UI.Icon.Item<UI.Icon.Name> | readonly UI.Icon.Item<UI.Icon.Name>[]
        activeIcon?: UI.Icon.Item<UI.Icon.Name> | readonly UI.Icon.Item<UI.Icon.Name>[]
        trailingIcon?: UI.Icon.Item<UI.Icon.Name>
        disabled?: boolean
        slot?: string
        class?: string
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
        [key: string]: unknown
    }

    /** Resolved key, heading and selection passed to each slot. */
    export interface Row {
        item: Item
        index: number
        value: string
        label: string
        trigger: string
        open: boolean
        ui: ReturnType<typeof recipe>
    }

    /** Named content and body slots receive the same item context. */
    export interface Slots {
        [name: string]: (scope: Row) => VNode[]
    }
}
