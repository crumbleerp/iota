import type recipe from './Menu.theme'
import type button from '../../element/button/Button.theme'
import type { Control } from '../../internal/control-content/ControlContent.types'
import type { Popover } from '../../overlay/popover/Popover.types'
import type { Hint } from '../../overlay/tooltip/Tooltip.types'
import type { DropdownMenuItem, DropdownMenuProps, NavigationMenuItem, NavigationMenuProps } from '@nuxt/ui'
import type { Slot } from 'vue'

/** Shared contracts for navigation menus and dropdowns. */
export declare namespace Menu {
    /** Continuous selection along the main axis of a single menu group. */
    export interface Range {
        group: HTMLElement
        items: HTMLElement[]
        horizontal: boolean
        start: number
        end: number
        cross: number
        size: number
        radius: string
        color: string
        shadow: string
        opacity?: string
        filter?: string
    }

    /** Independent permissions for a row and its child list. */
    export interface Drag {
        move?: boolean
        into?: boolean
    }

    /** Each pair identifies a group and row within the previous branch. */
    export interface Transfer {
        from: number[]
        to: number[]
        placement: 'before' | 'after' | 'inside'
    }

    /** Shared by local handlers and application-wide subscriptions. */
    export interface DragEvent extends Transfer {
        phase: 'start' | 'move' | 'drop' | 'cancel' | 'end'
        source: Item
        target?: Item
        tree: string
    }

    /** The root owns all mutations, including those from recursive menus. */
    export interface Tree {
        expanded: WeakMap<Item, boolean>
        keys: WeakMap<Item, string>
        sequence: number
        id: string
        notify: (phase: DragEvent['phase'], transfer: Transfer) => boolean
    }

    /** Preserve link and item options while keeping filtering local at every depth. */
    export type Item = {
        [K in keyof DropdownMenuItem as string extends K ? never : K extends 'children' | 'avatar' | 'badge' | 'kbds' | 'icon' | 'ignoreFilter' | 'type' | 'ui' ? never : K]: DropdownMenuItem[K]
    } & Control.Accessories & Hint & {
        'aria-label'?: string
        tabIndex?: number
        variant?: keyof typeof button.variants.variant
        activeColor?: Props['color']
        activeVariant?: keyof typeof button.variants.variant
        node?: {
            level: number
            position: number
            count: number
            tabIndex: number
            toggle?: () => void
        }
        checkbox?: boolean
        type?: NavigationMenuItem['type'] | 'checkbox' | 'separator'
        value?: string
        drag?: Drag
        popover?: boolean | (Exclude<NavigationMenuItem['popover'], boolean | undefined> & Popover.Props)
        icon?: UI.Icon.Item<UI.Icon.Name> | readonly UI.Icon.Item<UI.Icon.Name>[] | `i-${string}-${string}`
        /** Replaces icon while a branch is open or a destination is active. */
        activeIcon?: UI.Icon.Item<UI.Icon.Name> | readonly UI.Icon.Item<UI.Icon.Name>[]
        trailingIcon?: string
        ui?: NavigationMenuItem['ui'] & DropdownMenuItem['ui']
        children?: Item[] | Item[][]
        [field: string]: unknown
    }

    /** Navigation options shared by inline menus and dropdowns. */
    export interface Props {
        checkbox?: boolean
        drag?: Drag
        loop?: boolean
        rovingFocus?: boolean
        sortable?: boolean
        items?: Item[] | Item[][]
        as?: string
        orientation?: 'horizontal' | 'vertical'
        type?: 'single' | 'multiple'
        defaultValue?: string | string[]
        valueKey?: string
        color?: NavigationMenuProps['color']
        variant?: keyof typeof button.variants.variant | 'pill'
        collapsed?: boolean
        tooltip?: Item['tooltip']
        popover?: Item['popover']
        trailingIcon?: string
        contentOrientation?: 'horizontal' | 'vertical'
        viewport?: NavigationMenuProps['viewport']
        delayDuration?: number
        skipDelayDuration?: number
        disableHoverTrigger?: boolean
        disableClickTrigger?: boolean
        disablePointerLeaveClose?: boolean
        unmountOnHide?: boolean
        collapsible?: boolean
        size?: DropdownMenuProps['size']
        filter?: DropdownMenuProps['filter']
        filterFields?: string[]
        labelKey?: string
        descriptionKey?: string
        checkedIcon?: string
        loadingIcon?: string
        externalIcon?: boolean | string
        portal?: DropdownMenuProps['portal']
        theme?: NavigationMenuProps['ui'] & DropdownMenuProps['ui'] & { surface?: string }
        disabled?: boolean
    }

    /** Public slot scopes. A custom item slot can replace any of the standard row slots. */
    export interface Slots {
        [name: string]: Slot | undefined
        listbox?: Slot<{
            ui: ReturnType<typeof recipe>
            entry: typeof import('../../internal/menu-entry/MenuEntry.vue').default
            highlight: (payload?: { ref: HTMLElement }) => void
        }>
        'content-top'?: Slot<{ sub: boolean }>
        'content-bottom'?: Slot<{ sub: boolean }>
        empty?: Slot<{ searchTerm: string }>
        item?: Slot<{ item: Item, active: boolean, index: number, ui: ReturnType<typeof recipe> }>
    }
}
