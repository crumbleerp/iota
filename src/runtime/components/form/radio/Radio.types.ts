import type global from '../../../ui.theme'

/** Shared inputs for a single choice and a set of choices. */
export namespace Radio {
    /**
     *
     */
    export type Value = string | number | boolean

    /**
     *
     */
    export interface Props {
        id?: string
        name?: string
        disabled?: boolean
        required?: boolean
        color?: keyof typeof global.variants.color
        size?: keyof typeof global.variants.size
        indicator?: 'start' | 'end' | 'hidden'
        icon?: string
        defaultValue?: Value
    }

    /**
     *
     */
    export interface Item {
        [key: string]: unknown
        label?: string
        value?: Value
        description?: string
        disabled?: boolean
        icon?: string
    }
}
