/** Keep the edit segments inside Field while retaining native segment navigation. */
export default {
    slots: {
        base: 'min-w-0 flex-1 overflow-x-auto tabular-nums',
        separatorIcon: 'mx-1.5 text-muted',
        segment: 'shrink-0 text-default data-placeholder:text-muted motion-safe:duration-150 ease-settle',
    },
    compoundVariants: [
        {
            class: {
                base: 'gap-0 rounded-none p-0 bg-transparent dark:bg-transparent ring-0 has-focus-visible:ring-0 has-focus-visible:outline-none',
                segment: 'not-data-[segment=literal]:w-auto data-[segment=day]:w-auto data-[segment=month]:w-auto data-[segment=year]:w-auto px-1 data-[segment=literal]:px-0 -my-px focus:bg-inverted focus:text-inverted group-hover:focus:bg-inverted',
            },
        },
    ],
}
