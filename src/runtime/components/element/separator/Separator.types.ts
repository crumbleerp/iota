import type { Control } from '../../internal/control-content/ControlContent.types'
import type { SeparatorProps } from '@nuxt/ui'

/** Dividers for related regions and groups of controls. */
export namespace Separator {
    /** Shared line styling for inline and embedded separators. */
    export interface Line {
        color?: SeparatorProps['color']
        type?: SeparatorProps['type']
        size?: SeparatorProps['size']
        theme?: SeparatorProps['ui']
    }

    /** Optional content uses the same accessories as other controls. */
    export interface Props<Name extends UI.Icon.Name = UI.Icon.Name> extends Line, Control.Accessories, Omit<Control.Icons<Name>, 'loadingIcon'> {
        as?: SeparatorProps['as']
        label?: string
        orientation?: SeparatorProps['orientation']
        position?: SeparatorProps['position']
        decorative?: boolean
    }
}
