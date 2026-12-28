import global from '../../../ui.theme.ts'

/** Iota lines with flexible space around optional content. */
export default {
    slots: {
        root: 'min-w-0 shrink-0',
        border: 'min-h-0 min-w-0 flex-1',
        container: 'min-w-0 items-center justify-center gap-1.5',
        label: 'truncate',
        icon: 'size-4',
    },
    variants: {
        color: {
            neutral: { border: 'border-default' },
            primary: { border: global.surface.primary.outline },
            secondary: { border: global.surface.secondary.outline },
            success: { border: global.surface.success.outline },
            info: { border: global.surface.info.outline },
            warning: { border: global.surface.warning.outline },
            error: { border: global.surface.error.outline },
        },
    },
}
