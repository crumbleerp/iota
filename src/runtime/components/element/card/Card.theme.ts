/** Use a single surface with quiet dividers and a shared corner radius. */
export default {
    slots: {
        root: 'min-w-0 rounded-xl text-default wrap-anywhere',
        body: 'text-sm',
    },
    variants: {
        variant: {
            outline: { root: 'divide-y-0 border border-current/20 bg-elevated ring-0' },
            soft: { root: 'divide-y-0 bg-elevated' },
            subtle: { root: 'divide-y-0 border border-current/10 bg-transparent ring-0' },
            solid: { root: 'bg-inverted text-inverted' },
        },
    },
    defaultVariants: { variant: 'outline' as const },
}
