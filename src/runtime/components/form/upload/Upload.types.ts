import type { Avatar } from '../../element/avatar/Avatar.types'
import type { ButtonProps } from '@nuxt/ui'

/** Files selected locally or restored from a saved record. */
export declare namespace Upload {
    /** Metadata for a file already stored on the server. */
    export interface Item {
        name: string
        size: number
        type?: string
        avatar?: Avatar.Props
    }

    /** Options for the removal control. */
    export interface Delete extends Pick<ButtonProps, 'size' | 'color' | 'variant' | 'disabled'> {
        icon?: UI.Icon.Name
    }

    /** Actions shared by the picker and preview slots. */
    export interface Actions {
        open: () => void
        removeFile: (index?: number) => void
        files?: Item | Item[]
        isDragging: boolean
    }

    /** Context of a single entry in the selection. */
    export interface Entry extends Actions {
        index: number
        file: Item
    }
}
