import { tv } from '@nuxt/ui/utils/tv'
import { COLOR_PICKER_TARGET, COLOR_PICKER_THUMB } from './ColorPicker.const'


/** Palette geometry and shared drag response. */
export default tv({
    slots: {
        root: 'inline-grid align-top min-w-0 max-w-full text-default',
        picker: 'flex min-w-0 gap-4',
        selector: [COLOR_PICKER_TARGET, 'min-w-0 flex-1 rounded-lg'],
        selectorBackground: 'absolute inset-0 size-full rounded-lg',
        selectorThumb: COLOR_PICKER_THUMB,
        track: [COLOR_PICKER_TARGET, 'w-3 shrink-0 rounded-full cursor-pointer'],
        trackThumb: [COLOR_PICKER_THUMB, 'left-1/2'],
    },
    variants: {
        size: {
            xs: { root: 'w-56', selector: 'h-36' },
            sm: { root: 'w-60', selector: 'h-40' },
            md: { root: 'w-68', selector: 'h-48' },
            lg: { root: 'w-76', selector: 'h-56' },
            xl: { root: 'w-84', selector: 'h-64' },
        },
        disabled: { true: { root: 'opacity-60' } },
    },
    defaultVariants: { size: 'md' },
})
