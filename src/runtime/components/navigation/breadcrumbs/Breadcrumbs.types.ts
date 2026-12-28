import type recipe from './Breadcrumbs.theme'
import type { Control } from '../../internal/control-content/ControlContent.types'
import type { Hint } from '../../overlay/tooltip/Tooltip.types'
import type { LinkProps } from '@nuxt/ui'
import type { Slot } from 'vue'

/** Navigation path and customization contracts. */
export declare namespace Breadcrumbs {
    /** Classes for the path and individual destinations. */
    type Theme = Partial<Record<keyof typeof recipe.slots, string>>

    /** A link or a plain label with optional control accessories. */
    interface Item extends Omit<LinkProps, 'raw' | 'custom'>, Control.Accessories, Hint {
        label?: string
        activeIcon?: Control.Icons<UI.Icon.Name>['icon']
        leadingIcon?: Control.Icons<UI.Icon.Name>['leadingIcon']
        trailingIcon?: Control.Icons<UI.Icon.Name>['trailingIcon']
        icon?: Control.Icons<UI.Icon.Name>['icon']
        slot?: string
        theme?: Theme
        [key: string]: unknown
    }

    /** Destination data exposed to default and named item slots. */
    interface Scope {
        item: Item
        index: number
        active: boolean
        ui: ReturnType<typeof recipe>
    }

    /** Custom item bodies and individual leading, label and trailing regions. */
    interface Slots {
        [name: string]: Slot<Scope> | undefined
        item?: Slot<Scope>
        'item-leading'?: Slot<Scope>
        'item-label'?: Slot<Scope>
        'item-trailing'?: Slot<Scope>
        separator?: Slot<Scope>
    }
}
