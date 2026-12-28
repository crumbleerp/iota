import { tv } from '@nuxt/ui/utils/tv'

/** Keep media at full contrast in both thumbnail and fullscreen views. */
export default tv({
    slots: {
        trigger: 'inline-block max-w-full cursor-zoom-in rounded-lg align-middle focus-visible:outline-2 focus-visible:outline-primary',
        image: 'block max-w-full rounded-lg border border-default',
        viewer: 'grid w-full place-items-center',
        media: 'max-h-[calc(100dvh-10rem)] max-w-full rounded-lg border border-default object-contain',
    },
})
