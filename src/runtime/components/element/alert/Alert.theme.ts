import { tv } from '@nuxt/ui/utils/tv'

/** Keep actions close to the message and let them wrap on narrow screens. */
export default tv({
    slots: {
        root: 'w-full',
        body: 'flex items-start gap-3 p-4 sm:p-4',
        footer: 'px-4 pb-4 pt-0 sm:px-4',
        leading: 'flex shrink-0 items-center gap-2',
        icon: 'size-5',
        avatar: '',
        wrapper: 'flex min-w-0 flex-1 gap-3',
        caption: 'min-w-0',
        title: '',
        description: '',
        actions: 'flex flex-wrap items-center gap-2',
        close: '-m-1 shrink-0 text-inherit dark:text-inherit',
    },
    variants: {
        orientation: {
            vertical: { wrapper: 'flex-col' },
            horizontal: { wrapper: 'flex-wrap items-center', caption: 'flex-auto', actions: 'ms-auto' },
        },
    },
})
