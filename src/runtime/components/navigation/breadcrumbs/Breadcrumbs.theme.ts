import { tv } from '@nuxt/ui/utils/tv'

/** Keep each separator beside its destination when the path wraps. */
export default tv({
    slots: {
        root: 'min-w-0 max-w-full',
        list: 'flex flex-wrap items-center gap-0.5',
        item: 'flex min-w-0 max-w-full items-center gap-0.5',
        link: 'min-w-0',
        linkLeadingIcon: '',
        linkLeadingAvatar: '',
        linkLabel: 'truncate',
        separator: 'inline-flex shrink-0 items-center text-muted',
        separatorIcon: 'size-3.5',
    },
})
