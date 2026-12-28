import global from '../../../ui.theme.ts'

/** Use Iota surfaces for initials and icon fallbacks. */
export default {
    slots: {
        root: 'avatar-portrait leading-none motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-settle',
        fallback: 'text-inherit tracking-tight',
    },
    variants: {
        color: {
            neutral: { image: 'bg-inverted', root: 'bg-inverted text-inverted', fallback: 'text-inherit' },
            primary: { image: global.surface.primary.soft, root: [global.surface.primary.soft, 'text-soot'], fallback: 'text-inherit' },
            secondary: { image: global.surface.secondary.soft, root: [global.surface.secondary.soft, 'text-soot'], fallback: 'text-inherit' },
            info: { image: global.surface.info.soft, root: [global.surface.info.soft, 'text-soot'], fallback: 'text-inherit' },
            success: { image: global.surface.success.soft, root: [global.surface.success.soft, 'text-soot'], fallback: 'text-inherit' },
            warning: { image: global.surface.warning.soft, root: [global.surface.warning.soft, 'text-soot'], fallback: 'text-inherit' },
            error: { image: global.surface.error.soft, root: [global.surface.error.soft, 'text-soot'], fallback: 'text-inherit' },
        },
    },
}
