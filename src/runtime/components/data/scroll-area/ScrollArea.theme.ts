/** Keep native scrolling and reveal a quiet thumb on pointer or keyboard interaction. */
export default {
    slots: {
        root: 'min-h-0 min-w-0 outline-none focus-visible:outline-none [scrollbar-width:thin] [scrollbar-color:color-mix(in_srgb,currentColor_18%,transparent)_transparent] interact:[scrollbar-color:color-mix(in_srgb,currentColor_38%,transparent)_transparent] motion-safe:transition-[scrollbar-color] motion-safe:duration-150 motion-safe:ease-linear',
        item: 'min-w-0 shrink-0',
    },
}
