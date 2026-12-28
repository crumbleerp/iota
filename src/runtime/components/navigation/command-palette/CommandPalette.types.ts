import type { Menu } from '../menu/Menu.types'

/** Command data keeps the same accessories, links and callbacks as Menu. */
export namespace CommandPalette {
    /**
     *
     */
    export interface Item extends Menu.Item {
        keywords?: string[]
        placeholder?: string
        children?: Item[]
    }

    /**
     *
     */
    export interface Group {
        id: string
        label?: string
        items?: Item[]
        ignoreFilter?: boolean
        postFilter?: (term: string, items: Item[]) => Item[]
    }

    /**
     *
     */
    export interface Row {
        item: Item
        group: Group
        first: boolean
    }

    /**
     *
     */
    export type Value = Item | string | number | boolean
}
