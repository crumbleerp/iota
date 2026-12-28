import type { Menu } from '../../navigation/menu/Menu.types'
import type { ButtonProps } from '@nuxt/ui'

/** Group values and data-driven button definitions. */
export declare namespace ToggleGroup {
    /** A cleared single selection is undefined. */
    export type Value = string | number | (string | number)[] | undefined

    /** Custom value and label keys are resolved on each item. */
    export interface Item extends Pick<Menu.Item, 'label' | 'aria-label' | 'icon' | 'activeIcon' | 'disabled' | 'color' | 'variant' | 'activeColor' | 'activeVariant' | 'class' | 'badge' | 'kbds' | 'avatar' | 'chip' | 'tooltip' | 'onSelect'> {
        onClick?: ButtonProps['onClick']
        value?: string | number
        [key: string]: unknown
    }
}
