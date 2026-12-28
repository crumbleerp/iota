import { tv } from '@nuxt/ui/utils/tv'

/** The group joins the fields. Each editor owns its surface and segments. */
export default tv({
    slots: {
        root: 'w-full',
        date: 'w-auto flex-1',
        time: 'w-auto flex-1',
    },
})
