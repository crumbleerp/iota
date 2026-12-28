import { tv } from '@nuxt/ui/utils/tv'
import { COLLAPSIBLE_CHEVRON } from '../../element/collapsible/Collapsible.const'

/** Align each disclosure with the shared button and title metrics. */
export default tv({
    slots: {
        root: 'relative flex w-full min-w-0 flex-col text-default',
        list: 'p-0',
        item: 'min-w-0',
        viewport: 'overflow-visible',
        surface: '',
        cardBody: 'p-1 sm:p-1',
        header: 'min-w-0',
        trigger: 'group text-start',
        control: 'w-full flex-nowrap',
        leadingIcon: '',
        label: 'flex-1',
        trailingIcon: COLLAPSIBLE_CHEVRON,
        content: 'rounded-lg',
        body: 'px-3 pt-1 pb-3 text-sm leading-relaxed text-muted wrap-anywhere',
    },
    variants: {
        variant: {
            plain: {},
            card: { list: 'gap-2' },
        },
    },
})
