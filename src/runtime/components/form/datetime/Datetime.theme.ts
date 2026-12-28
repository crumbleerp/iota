import { tv } from '@nuxt/ui/utils/tv'

/** The group joins the fields. Each editor owns its surface and segments. */
export default tv({
    slots: {
        root: 'w-full',
        date: 'w-auto flex-auto',
        time: 'w-auto flex-auto',
    },
})
