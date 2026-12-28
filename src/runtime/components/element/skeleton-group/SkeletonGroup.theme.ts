import { tv } from '@nuxt/ui/utils/tv'

/** Clip one neutral ripple to all placeholders in the group. */
export default tv({
    slots: {
        root: 'relative isolate min-w-0',
        layer: '',
        ripple: 'bg-soot/10 dark:bg-ivory/15',
    },
})
