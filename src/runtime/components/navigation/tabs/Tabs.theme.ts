import { tv } from '@nuxt/ui/utils/tv'

/** Use Menu for the interactive surface and stack panels during content swaps. */
export default tv({
    slots: {
        root: 'flex min-w-0 flex-col gap-3',
        list: 'min-w-0 max-w-full self-start rounded-lg',
        group: '',
        trigger: '',
        panels: 'grid min-w-0 flex-1',
        content: 'col-start-1 row-start-1 min-w-0 rounded-lg outline-hidden',
    },
    variants: {
        filled: { true: { list: 'bg-elevated' } },
        orientation: { vertical: { root: 'flex-row', list: 'shrink-0' }, horizontal: { list: 'overflow-x-auto', trigger: 'shrink-0 whitespace-nowrap' } },
    },
})
