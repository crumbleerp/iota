import type recipe from '../../element/button/Button.theme'
import type Button from '../../element/button/Button.vue'
import type { Slot } from 'vue'

/** Shared button options for pressed controls. */
export declare namespace Toggle {
    /** Controls inherit Button's variants and sizing. */
    export interface Base {
        id?: string
        name?: string
        required?: boolean
        disabled?: boolean
        color?: keyof typeof recipe.variants.color
        activeColor?: keyof typeof recipe.variants.color
        variant?: keyof typeof recipe.variants.variant
        activeVariant?: keyof typeof recipe.variants.variant
        size?: keyof typeof recipe.variants.size
    }

    /** Button content and accessories available to individual toggles. */
    export interface Item<Name extends UI.Icon.Name = UI.Icon.Name> extends /* @vue-ignore */ Pick<Parameters<typeof Button<Name>>[0],
        'activeIcon' | 'loading' | 'label'
        | 'square' | 'block' | 'leading' | 'trailing' | 'theme' | 'onClick' | 'inactiveClass' | 'activeClass'> {
        'aria-label'?: string
        class?: string
    }

    /** Content receives the active state and the resolved Button theme. */
    export interface Slots<T = object> {
        leading?: Slot<T & { active: boolean, ui: ReturnType<typeof recipe> }>
        default?: Slot<T & { active: boolean, ui: ReturnType<typeof recipe> }>
        trailing?: Slot<T & { active: boolean, ui: ReturnType<typeof recipe> }>
    }
}
