import type recipe from './Kbd.theme'
import type { Component } from 'vue'

/** Keyboard labels used independently or in shortcut sequences. */
export namespace Kbd {
    /** A single physical key or a custom slot label. */
    export interface Props {
        as?: string | Component
        value?: string
        color?: keyof typeof recipe.variants.color
        variant?: keyof typeof recipe.variants.variant
        size?: keyof typeof recipe.variants.size
        class?: NonNullable<Parameters<typeof recipe>[0]>['class']
        theme?: { ripple?: string, base?: NonNullable<Parameters<typeof recipe>[0]>['class'] }
    }
}
