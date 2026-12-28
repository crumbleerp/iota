import { tv } from '@nuxt/ui/utils/tv'
import global from '../../../ui.theme'

/** Keep the status and recovery action aligned with the headline. */
export default tv({
    slots: {
        root: 'flex min-h-dvh flex-col justify-center py-12 text-default',
        wrapper: 'mx-auto flex w-full max-w-2xl flex-col items-start gap-6',
        status: ['flex items-center gap-3', global.foreground.error],
        leading: 'flex items-center gap-2',
        leadingIcon: 'size-10 sm:size-14',
        statusCode: 'font-mono text-5xl tracking-tighter sm:text-7xl',
        statusMessage: 'text-3xl font-medium tracking-tight text-balance sm:text-5xl',
        message: 'mt-3 max-w-lg text-base text-pretty sm:text-lg',
        links: 'flex flex-wrap items-center gap-2',
    },
})
