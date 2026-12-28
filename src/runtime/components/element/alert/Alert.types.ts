import type recipe from './Alert.theme'
import type { Control } from '../../internal/control-content/ControlContent.types'
import type UIButton from '../button/Button.vue'
import type { CardActions } from '../card/Card.types'
import type { AlertProps, CardProps } from '@nuxt/ui'
import type { Slot } from 'vue'

/** Shared message surface and content slots. */
export namespace Alert {
    /** Card presentation, accessories and dismissal options. */
    export interface Props<Name extends UI.Icon.Name = UI.Icon.Name> extends CardActions, Control.Identity {
        appear?: boolean
        as?: CardProps['as']
        title?: string
        description?: string
        color?: AlertProps['color']
        variant?: CardProps['variant']
        orientation?: AlertProps['orientation']
        icon?: Control.Icons<Name>['icon']
        close?: boolean | Parameters<typeof UIButton<UI.Icon.Name>>[0]
        closeIcon?: Name
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
    }

    /** Overrides shared with transient notifications. */
    export interface Slots {
        leading?: Slot<{ ui: ReturnType<typeof recipe> }>
        title?: Slot
        description?: Slot
        actions?: Slot
        close?: Slot<{ ui: ReturnType<typeof recipe>, close: (event?: MouseEvent) => void }>
        footer?: Slot
    }
}
