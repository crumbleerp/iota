import { tv } from '@nuxt/ui/utils/tv'
import { UI_ORIENTATIONS, UI_SIZES } from '../../../ui.const'
import global from '../../../ui.theme'
import label from '../../internal/label/Label.theme'

/** Compact labels retain a stable height as their status changes. */
export default tv({
    base: 'relative isolate inline-flex badge-cursor max-w-full shrink-0 items-center justify-center align-middle font-medium leading-none tabular-nums motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-settle',
    variants: {
        ...label.variants,
        size: {
            xs: 'h-5 min-w-5 gap-1 rounded-sm px-1.5 text-xs',
            sm: 'h-6 min-w-6 gap-1 rounded-md px-2 text-xs',
            md: 'h-7 min-w-7 gap-1.5 rounded-md px-2 text-sm',
            lg: 'h-8 min-w-8 gap-1.5 rounded-lg px-2.5 text-sm',
            xl: 'h-9 min-w-9 gap-2 rounded-lg px-3 text-base',
        },
        square: { true: 'aspect-square px-0' },
        fieldGroup: {
            horizontal: ['h-auto rounded-lg', global.join.horizontal],
            vertical: ['h-auto rounded-lg', global.join.vertical],
        },
    },
    compoundVariants: [
        ...label.compoundVariants,
        { variant: ['outline', 'subtle'], class: 'field-edge' },
        ...UI_SIZES.map(size => ({
            size,
            fieldGroup: [...UI_ORIENTATIONS],
            class: global.variants.size[size].base,
        })),
    ],
    defaultVariants: { size: 'md', color: global.defaultVariants.color, variant: 'solid' },
})

/** Content regions shared by label, icon and avatar examples. */
export const BADGE_CONTENT = tv({
    slots: {
        layer: 'ripple-layer pointer-events-none absolute inset-0 -z-10 overflow-hidden motion-reduce:hidden',
        curtain: 'absolute inset-0 opacity-0',
        label: 'min-w-0 truncate',
        leadingIcon: 'size-4 shrink-0',
        trailingIcon: 'size-4 shrink-0',
        leadingAvatar: 'shrink-0',
    },
})
