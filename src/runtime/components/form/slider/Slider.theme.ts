/** Keep the fill synchronous with the pointer. Only the thumb feedback settles. */
export default {
    slots: {
        root: 'slider-control cursor-pointer',
        track: 'overflow-visible bg-transparent',
        range: 'transition-colors duration-300 ease-settle motion-reduce:transition-none',
        thumb: 'size-(--slider-thumb)! outline-none! ring-0! cursor-grab active:cursor-grabbing before:absolute before:inset-0 before:rounded-full before:bg-inherit interact:before:scale-110 active:before:scale-95 before:transition-transform before:duration-300 before:ease-settle motion-reduce:before:transition-none',
    },
    variants: {
        color: {
            primary: { thumb: 'bg-primary' },
            secondary: { thumb: 'bg-secondary' },
            neutral: { thumb: 'bg-inverted' },
            info: { thumb: 'bg-info' },
            success: { thumb: 'bg-success' },
            warning: { thumb: 'bg-warning' },
            error: { thumb: 'bg-error' },
        },
        orientation: {
            horizontal: { root: 'min-h-10' },
            vertical: { root: 'min-w-10' },
        },
        size: {
            xs: { track: 'data-[orientation=horizontal]:h-0.5 data-[orientation=vertical]:w-0.5', root: 'slider-thumb-3.5' },
            sm: { track: 'data-[orientation=horizontal]:h-1 data-[orientation=vertical]:w-1', root: 'slider-thumb-4' },
            md: { track: 'data-[orientation=horizontal]:h-2 data-[orientation=vertical]:w-2', root: 'slider-thumb-5' },
            lg: { track: 'data-[orientation=horizontal]:h-3 data-[orientation=vertical]:w-3', root: 'slider-thumb-6' },
            xl: { track: 'data-[orientation=horizontal]:h-4 data-[orientation=vertical]:w-4', root: 'slider-thumb-7' },
        },
        disabled: {
            true: { root: 'opacity-50 cursor-not-allowed', thumb: 'pointer-events-none' },
        },
    },
}
