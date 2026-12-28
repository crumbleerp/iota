import global from '../../../ui.theme.ts'

/** Use Iota surfaces for initials and icon fallbacks. */
export default {
    slots: {
        root: 'leading-none motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-settle',
        fallback: 'text-inherit tracking-tight',
    },
    variants: {
        color: {
            neutral: { root: 'bg-inverted text-inverted', fallback: 'text-inherit' },
            primary: { root: [global.surface.primary.soft, 'text-soot'], fallback: 'text-inherit' },
            secondary: { root: [global.surface.secondary.soft, 'text-soot'], fallback: 'text-inherit' },
            info: { root: [global.surface.info.soft, 'text-soot'], fallback: 'text-inherit' },
            success: { root: [global.surface.success.soft, 'text-soot'], fallback: 'text-inherit' },
            warning: { root: [global.surface.warning.soft, 'text-soot'], fallback: 'text-inherit' },
            error: { root: [global.surface.error.soft, 'text-soot'], fallback: 'text-inherit' },
        },
    },
}
