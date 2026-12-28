import type recipe from './Badge.theme'
import type { BADGE_CONTENT } from './Badge.theme'
import type { Control } from '../../internal/control-content/ControlContent.types'
import type { Component } from 'vue'

/** Compact status and count labels. */
export namespace Badge {
    /** Use the same options for an independent badge or a control accessory. */
    export interface Props<Name extends UI.Icon.Name = UI.Icon.Name> extends Omit<Control.Icons<Name>, 'loadingIcon'>, Control.Identity {
        as?: string | Component
        label?: string | number
        color?: keyof typeof recipe.variants.color
        variant?: keyof typeof recipe.variants.variant
        size?: keyof typeof recipe.variants.size
        embedded?: boolean
        square?: boolean
        leading?: boolean
        trailing?: boolean
        theme?: Partial<Record<'base' | keyof typeof BADGE_CONTENT.slots, string>>
    }
}
