import type recipe from './User.theme'
import type button from '../../element/button/Button.theme'
import type { Control } from '../../internal/control-content/ControlContent.types'
import type { Hint } from '../../overlay/tooltip/Tooltip.types'
import type { LinkProps, UserProps } from '@nuxt/ui'
import type { Component, Slot } from 'vue'

/** Identity, contact details and optional navigation. */
export namespace User {
    /** Shared accessories and profile link options. */
    export interface Props<Name extends UI.Icon.Name = UI.Icon.Name> extends Control.Accessories, Hint, Omit<Control.Icons<Name>, 'loadingIcon'> {
        as?: string | Component
        name?: string
        description?: string
        size?: UserProps['size']
        orientation?: UserProps['orientation']
        variant?: keyof typeof button.variants.variant
        color?: keyof typeof button.variants.color
        to?: LinkProps['to']
        href?: LinkProps['href']
        target?: LinkProps['target']
        onClick?: UserProps['onClick']
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
    }

    /** Replace the portrait, individual text lines or the complete caption. */
    export interface Slots {
        avatar?: Slot<{ ui: ReturnType<typeof recipe> }>
        name?: Slot
        description?: Slot
        default?: Slot
    }
}
