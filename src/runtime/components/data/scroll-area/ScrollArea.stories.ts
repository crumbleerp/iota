import { useElementSize } from '@vueuse/core'
import { h, ref } from 'vue'
import UIBadge from '../../element/badge/Badge.vue'
import UIButton from '../../element/button/Button.vue'
import UICard from '../../element/card/Card.vue'
import UITitle from '../../element/title/Title.vue'
import { SCROLL_AREA_ITEMS as revisions, SCROLL_AREA_NOTES as notes } from './ScrollArea.const'
import ScrollArea from './ScrollArea.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const Area = ScrollArea<number>
const methods = {
    renderRow({ item }: { item: number }) {
        return h('div', { class: 'flex h-14 items-center justify-between gap-4 px-4' }, [
            h('span', { class: 'text-sm font-medium tabular-nums' }, `Revision ${ item}`),
            h(UIBadge, { label: item % 3 ? 'Ready' : 'Preview', color: item % 3 ? 'success' : 'neutral', variant: 'soft', size: 'sm' }),
        ])
    },
    renderCard({ item }: { item: number }) {
        return h(UICard, { class: 'h-36', title: `Revision ${ item}`, description: notes[(item - 1) % notes.length], variant: 'subtle' })
    },
    renderLanes(responsive: boolean) {
        const container = ref<HTMLElement>()
        const { width } = useElementSize(container)
        return () => h('div', { ref: container, class: 'w-full max-w-3xl' }, [
            h(Area, {
                items: revisions, class: 'h-96', shadow: true, 'aria-label': 'Release notes',
                virtualize: { lanes: responsive ? Math.max(1, Math.floor(width.value / 220)) : 2, estimateSize: 144, skipMeasurement: true, gap: 12 },
            }, methods.renderCard),
        ])
    },
}

const meta = {
    title: 'Data/ScrollArea',
    component: Area,
    args: { orientation: 'vertical', shadow: false, virtualize: false },
    argTypes: { orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] } },
    render: args => () => h(UICard, { theme: { body: 'p-0 sm:p-0' }, class: 'w-80 max-w-full overflow-hidden' }, () =>
        h(Area, { ...args, items: revisions.slice(0, 24), class: 'h-72', 'aria-label': 'Deployment history' }, methods.renderRow)),
} satisfies Meta<typeof Area>

/** Scroll content with a mouse, keyboard or touch. */
export default meta

/** Read a single block of content in a bounded viewport. */
export const Default: StoryObj<typeof meta> = {
    render: args => () => h(Area, {
        ...args, class: 'h-72 w-80 max-w-full', 'aria-label': 'Release notes', theme: { viewport: 'gap-3' },
    }, () => notes.map((_, index) => methods.renderCard({ item: index + 1 }))),
}

/** Render one row per item using the default slot. */
export const Items: StoryObj<typeof meta> = {}

/** Fade only the edges that have more content. */
export const Shadow: StoryObj<typeof meta> = { args: { shadow: { size: 32 } } }

/** Scroll through a horizontal strip of release notes. */
export const Orientation: StoryObj<typeof meta> = {
    args: { orientation: 'horizontal', shadow: true },
    render: args => () => h(Area, {
        ...args, items: revisions.slice(0, 24), class: 'w-full max-w-2xl', 'aria-label': 'Release notes',
        theme: { viewport: 'gap-3', item: 'w-56' },
    }, methods.renderCard),
}

/** Jump between the first, middle and last of 10,000 fixed-height rows. */
export const Virtualize: StoryObj<typeof meta> = {
    render: () => {
        const area = ref<{ virtualizer?: { scrollToIndex: (index: number) => void } }>()
        return () => h('div', { class: 'grid w-80 max-w-full gap-3' }, [
            h('div', { class: 'grid grid-cols-3 gap-2' }, [1, 5000, 10000].map(item =>
                h(UIButton, { label: String(item), variant: 'soft', size: 'sm', onClick: () => area.value?.virtualizer?.scrollToIndex(item - 1) }))),
            h(UICard, { theme: { body: 'p-0 sm:p-0' }, class: 'overflow-hidden' }, () =>
                h(Area, {
                    ref: area, items: revisions, shadow: true, class: 'h-72', 'aria-label': 'Deployment history',
                    virtualize: { estimateSize: 56, overscan: 4, skipMeasurement: true },
                }, methods.renderRow)),
        ])
    },
}

/** Virtualize 10,000 cards along the horizontal axis. */
export const Horizontal: StoryObj<typeof meta> = {
    render: () => () => h(Area, {
        items: revisions, orientation: 'horizontal', shadow: true, class: 'h-56 w-full max-w-2xl',
        'aria-label': 'Release notes', theme: { item: 'w-56' }, virtualize: { estimateSize: 224, gap: 12, skipMeasurement: true },
    }, methods.renderCard),
}

/** Measure cards of different heights in two independent columns. */
export const Masonry: StoryObj<typeof meta> = { render: () => methods.renderLanes(false) }

/** Resize the preview to change the number of columns. */
export const ResponsiveLanes: StoryObj<typeof meta> = { render: () => methods.renderLanes(true) }

/** Share one scroll position between a heading and a virtual list. */
export const External: StoryObj<typeof meta> = {
    render: () => {
        const container = ref<HTMLElement>()
        return () => h('div', { ref: container, class: 'h-72 w-80 max-w-full overflow-y-auto', tabindex: 0 }, [
            h(UITitle, { title: 'Deployments', size: 'sm', class: 'flex h-12 items-center px-4' }),
            h(Area, {
                items: revisions,
                virtualize: { getScrollElement: () => container.value ?? null, scrollMargin: 48, estimateSize: 56, skipMeasurement: true },
            }, methods.renderRow),
        ])
    },
}
