import global from '../../../ui.theme.ts'

/** Use the same solid foreground and background pairs as other controls. */
export default {
    fill: {
        neutral: 'fill-soot dark:fill-ivory',
        primary: 'fill-aster',
        secondary: 'fill-veil',
        success: 'fill-jade',
        info: 'fill-azure',
        warning: 'fill-marigold',
        error: 'fill-poppy',
    },
    slots: {
        base: 'pointer-events-none select-none ring-0 tabular-nums motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-settle',
    },
    variants: {
        inset: { false: 'm-1' },
        color: {
            neutral: global.variants.color.neutral.base,
            primary: global.variants.color.primary.base,
            secondary: global.variants.color.secondary.base,
            info: global.variants.color.info.base,
            success: global.variants.color.success.base,
            warning: global.variants.color.warning.base,
            error: global.variants.color.error.base,
        },
    },
}
