import type { Avatar } from '../../element/avatar/Avatar.types'
import type { Badge } from '../../element/badge/Badge.types'
import type Chip from '../../element/chip/Chip.vue'
import type { Kbd } from '../../element/kbd/Kbd.types'

/** Shared contracts for interactive controls. */
export declare namespace Control {
    /** Visible text before and after the editable value. */
    export interface Affixes {
        prefix?: string
        suffix?: string
    }

    /** Portraits and status indicators shared by badges and controls. */
    export interface Identity {
        chip?: boolean | InstanceType<typeof Chip>['$props']
        avatar?: Avatar.Props | Avatar.Props[]
    }

    /** Optional status label and keyboard shortcut beside the caption. */
    export interface Accessories extends Identity {
        badge?: string | number | Badge.Props
        kbds?: (string | Kbd.Props)[]
    }

    /** Icons accepted by buttons and text editors. */
    export interface Icons<Name extends UI.Icon.Name> {
        icon?: UI.Icon.Item<Name> | readonly UI.Icon.Item<Name>[]
        leadingIcon?: UI.Icon.Item<Name>
        trailingIcon?: UI.Icon.Item<Name>
        loadingIcon?: UI.Icon.Item<Name>
    }
}
