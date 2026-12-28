import type { Hint } from '../../overlay/tooltip/Tooltip.types'
import type Chip from '../chip/Chip.vue'
import type { AvatarProps } from '@nuxt/ui'

/** Avatar options shared by controls and navigation. */
export declare namespace Avatar {
    /** Native image attributes and Iota fallback content. */
    export interface Props<Name extends UI.Icon.Name = UI.Icon.Name> extends Hint, /* @vue-ignore */ Omit<AvatarProps, 'ui' | 'icon' | 'chip' | 'as' | 'src'> {
        src?: string | { light: string, dark: string }
        as?: AvatarProps['as']
        icon?: Name | UI.Icon.Groups['leading'][number]
        chip?: boolean | Pick<InstanceType<typeof Chip>['$props'], 'size' | 'position' | 'color' | 'show' | 'animated' | 'text' | 'inset' | 'theme'>
        theme?: AvatarProps['ui']
    }
}
