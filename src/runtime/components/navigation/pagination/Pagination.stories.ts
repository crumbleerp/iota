import { h, ref } from 'vue'
import { BUTTON_VARIANTS } from '../../../storybook/const'
import { UI_COLORS, UI_SIZES } from '../../../ui.const'
import Button from '../../element/button/Button.vue'
import Pagination from './Pagination.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const meta = {
    title: 'Navigation/Pagination',
    component: Pagination,
    args: { total: 100, defaultPage: 5 },
    argTypes: {
        color: { control: 'select', options: UI_COLORS },
        activeColor: { control: 'select', options: UI_COLORS },
        variant: { control: 'select', options: BUTTON_VARIANTS },
        activeVariant: { control: 'select', options: BUTTON_VARIANTS },
        size: { control: 'select', options: UI_SIZES },
    },
} satisfies Meta<typeof Pagination>

/** Navigate a collection one page at a time. */
export default meta

/** Move the selection or jump straight to the first or last page. */
export const Default: StoryObj<typeof meta> = {}

/** A partial last page counts toward the total. */
export const Total: StoryObj<typeof meta> = { args: { total: 73 } }

/** Split one hundred records into five pages. */
export const ItemsPerPage: StoryObj<typeof meta> = { args: { itemsPerPage: 20 } }

/** Keep one neighbor on either side of the current page. */
export const SiblingCount: StoryObj<typeof meta> = { args: { siblingCount: 1 } }

/** Keep the first and last page visible across gaps. */
export const ShowEdges: StoryObj<typeof meta> = { args: { showEdges: true, siblingCount: 1 } }

/** Navigate by number alone. */
export const ShowControls: StoryObj<typeof meta> = { args: { showControls: false, showEdges: true } }

/** Compare all navigation colors. */
export const Color: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid w-full min-w-0 grid-cols-1 gap-4' }, UI_COLORS.map(color => h(Pagination, { ...args, key: color, color, 'aria-label': color }))),
}

/** Outline inactive page buttons. */
export const Variant: StoryObj<typeof meta> = { args: { variant: 'outline' } }

/** Compare selected page colors with neutral controls. */
export const ActiveColor: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid w-full min-w-0 grid-cols-1 gap-4' }, UI_COLORS.map(activeColor => h(Pagination, { ...args, key: activeColor, activeColor, 'aria-label': activeColor }))),
}

/** Give the selected page a solid fill. */
export const ActiveVariant: StoryObj<typeof meta> = { args: { activeVariant: 'solid' } }

/** Compare the five button sizes. */
export const Size: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid w-full min-w-0 max-w-full grid-cols-1 justify-items-center gap-4' }, UI_SIZES.map(size => h(Pagination, { ...args, size }))),
}

/** Lock all controls while data loads. */
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true } }

/** Give each destination its own URL fragment. */
export const WithLinks: StoryObj<typeof meta> = { args: { to: page => `#page-${ page}`, showEdges: true, siblingCount: 1 } }

/** Keep a result counter in sync with the current page. */
export const Controlled: StoryObj<typeof meta> = {
    render: args => {
        const page = ref(1)
        return () => h('div', { class: 'grid w-full min-w-0 max-w-full grid-cols-1 justify-items-center gap-3' }, [
            h(Pagination, { ...args, page: page.value, 'onUpdate:page': value => { page.value = value ?? 1 } }),
            h('output', { class: 'text-sm text-muted' }, `Page ${ page.value}`),
        ])
    },
}

/** Customize the previous and next actions while hiding the outer controls. */
export const Slots: StoryObj<typeof meta> = {
    args: { showControls: false, siblingCount: 1 },
    render: args => () => h(Pagination, args, {
        prev: () => h(Button<UI.Icon.Name>, { label: 'Previous', variant: 'ghost', size: 'sm' }),
        next: () => h(Button<UI.Icon.Name>, { label: 'Next', variant: 'ghost', size: 'sm' }),
    }),
}
