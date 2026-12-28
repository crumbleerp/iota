import { tv } from '@nuxt/ui/utils/tv'
import indicator from '../../internal/indicator/Indicator.theme'

/** Shared row, group and search styles for inline and floating menus. */
export default tv({
    slots: {
        content: 'flex min-w-32 max-w-popup flex-col',
        root: 'outline-hidden relative flex min-h-0 min-w-0 flex-col text-default',
        viewport: 'relative flex min-h-0 scroll-py-1 flex-col overflow-x-hidden overflow-y-auto',
        group: 'menu-group flex min-w-0 flex-col gap-0.5 p-1',
        link: 'menu-entry min-w-0 w-full justify-start text-start transition-[color]',
        disclosure: 'absolute inset-y-0 z-10 m-auto size-7',
        buttonLabel: 'min-w-0 w-full flex-nowrap text-start',
        grid: 'grid grid-cols-2 [&>:last-child:nth-child(odd)]:col-span-full',
        childList: 'min-w-0 ms-3 data-[state=closed]:-mt-0.5',
        branch: 'relative ps-1.25',
        guide: 'pointer-events-none absolute inset-y-0 start-0',
        drop: indicator.surface,
        selection: 'pointer-events-none absolute start-0 top-0 opacity-0',
        current: 'menu-current relative font-medium',
        label: 'flex items-center font-semibold text-muted tracking-wide text-xs',
        separator: 'my-1 col-span-full',
        input: 'm-1',
        empty: 'p-3 text-sm text-muted',
        itemWrapper: 'menu-caption min-w-0 flex-1',
        itemLabel: 'flex items-center gap-1 wrap-anywhere',
        itemDescription: 'mt-0',
        itemLeadingIcon: 'shrink-0',
        itemLeadingAvatar: 'shrink-0',
        itemTrailing: 'menu-accessory ms-auto flex shrink-0 items-center gap-1.5',
        itemTrailingIcon: 'shrink-0 motion-safe:transition-transform motion-safe:ease-settle',
        itemLabelExternalIcon: 'shrink-0',
        itemTrailingKbds: 'ms-auto',
    },
    variants: {
        size: {
            xs: { disclosure: 'end-0 text-xs', root: 'text-xs', label: 'gap-1 p-1' },
            sm: { disclosure: 'end-1 text-sm', root: 'text-xs', label: 'gap-1.5 p-1.5' },
            md: { disclosure: 'end-2 text-base', root: 'text-sm', label: 'gap-1.5 p-1.5' },
            lg: { disclosure: 'end-3 text-lg', root: 'text-sm', label: 'gap-2 p-2' },
            xl: { disclosure: 'end-4 text-xl', root: 'text-base', label: 'gap-2 p-2' },
        },
        split: {
            true: { link: 'pe-9' },
        },
        horizontal: {
            true: { separator: 'mx-1 my-0 h-4', viewport: 'flex-row justify-between overflow-visible', group: 'menu-horizontal flex-row items-center gap-1', link: 'w-auto' },
        },
        collapsed: {
            true: { root: 'mx-auto w-fit', link: 'justify-center', itemWrapper: 'contents', itemLabel: 'hidden', itemDescription: 'hidden', itemTrailing: 'hidden', buttonLabel: 'flex-col justify-center' },
        },
        expanded: { true: { itemTrailingIcon: 'rotate-180' } },
    },
    compoundVariants: [
        { split: true, size: 'xs', class: { link: 'pe-7' } },
        { split: true, size: 'md', class: { link: 'pe-11' } },
        { split: true, size: 'lg', class: { link: 'pe-13' } },
        { split: true, size: 'xl', class: { link: 'pe-15' } },
    ],
    defaultVariants: { size: 'md' },
})
