import { tv } from '@nuxt/ui/utils/tv'

/** Give icon actions a forgiving hit target without changing the glyph size. */
export default tv({
    slots: {
        base: 'relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md text-inherit transition-colors interact:bg-current/5 active:bg-current/10 outline-hidden disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none',
        ripple: '',
        glyph: 'relative pointer-events-none',
    },
    variants: {
        compact: {
            true: { base: 'size-4' },
            false: { base: '-m-1 min-h-7 min-w-7 p-1' },
        },
    },
})
