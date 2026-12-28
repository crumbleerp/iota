import { tv } from '@nuxt/ui/utils/tv'

/** Place the stack inside Container gutters without intercepting page clicks. */
export default tv({
    slots: {
        root: 'pointer-events-none fixed inset-0 z-50 flex overflow-y-auto py-4 sm:py-6',
        list: 'flex w-full max-w-sm shrink-0 flex-col gap-3',
    },
    variants: {
        position: {
            'top-left': { root: 'items-start justify-start' },
            'top-center': { root: 'items-start justify-center' },
            'top-right': { root: 'items-start justify-end' },
            'bottom-left': { root: 'items-start justify-start', list: 'mt-auto' },
            'bottom-center': { root: 'items-start justify-center', list: 'mt-auto' },
            'bottom-right': { root: 'items-start justify-end', list: 'mt-auto' },
        },
        stacked: { true: { list: 'notification-stack' } },
        visible: { true: { list: 'pointer-events-auto' } },
    },
})
