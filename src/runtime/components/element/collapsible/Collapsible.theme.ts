import { tv } from '@nuxt/ui/utils/tv'

/** Keep the measured panel free of padding so it can close completely. */
export default tv({
    slots: {
        root: 'min-w-0',
        header: '',
        panel: 'min-w-0 overflow-clip',
        content: 'flow-root min-w-0',
    },
    variants: {
        open: { false: { panel: 'h-0 opacity-0' } },
    },
})
