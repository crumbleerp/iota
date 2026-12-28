import { tv } from '@nuxt/ui/utils/tv'

/** Keep media at full contrast in both thumbnail and fullscreen views. */
export default tv({
    slots: {
        trigger: 'inline-block max-w-full cursor-zoom-in rounded-lg align-middle focus-visible:outline-2 focus-visible:outline-current',
        image: 'block max-w-full rounded-lg border border-default',
        viewer: 'relative flex size-full items-center justify-center bg-soot',
        media: 'max-h-full max-w-full object-contain',
        close: 'absolute! top-[max(1rem,env(safe-area-inset-top))] end-[max(1rem,env(safe-area-inset-right))]',
    },
})
