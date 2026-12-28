/** Use the shared semantic fills on a quiet track in either theme. */
export default {
    slots: {
        root: 'progress-track',
        base: 'bg-soot/10 dark:bg-ivory/15 rounded-full',
        indicator: 'rounded-full transition-transform duration-300 ease-settle motion-reduce:transition-none motion-reduce:data-[state=indeterminate]:animate-none',
        status: 'text-default font-mono tabular-nums duration-300 ease-settle',
        steps: 'text-default',
        step: 'motion-reduce:transition-none',
    },
    variants: {
        animation: {
            liquid: { indicator: 'progress-liquid' },
        },
        color: {
            primary: { steps: 'text-default' },
            secondary: { steps: 'text-default' },
            info: { steps: 'text-default' },
            success: { steps: 'text-default' },
            warning: { steps: 'text-default' },
            error: { steps: 'text-default' },
            neutral: { steps: 'text-default' },
        },
    },
    defaultVariants: { animation: 'liquid' as const },
}
