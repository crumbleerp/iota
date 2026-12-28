import { tv } from '@nuxt/ui/utils/tv'

/** Keep one inset Menu surface around the attached controls. */
export default tv({
    slots: { root: 'w-fit max-w-full rounded-lg', item: '' },
    variants: {
        attached: { true: { root: 'bg-elevated' } },
    },
})
