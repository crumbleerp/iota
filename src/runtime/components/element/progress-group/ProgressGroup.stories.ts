import { h, ref } from 'vue'
import { UI_COLORS, UI_ORIENTATIONS } from '../../../ui.const'
import Button from '../button/Button.vue'
import { PROGRESS_SIZES } from '../progress/Progress.const'
import ProgressGroup from './ProgressGroup.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const storage = [
    { label: 'System', value: 24, color: 'neutral', icon: 'settings' },
    { label: 'Applications', value: 8, color: 'error', icon: 'layers' },
    { label: 'Documents', value: 12, color: 'warning', icon: 'file' },
    { label: 'Media', value: 42, color: 'success', icon: 'image' },
]
const resources = [
    { label: 'Compute', value: 42, color: 'primary' },
    { label: 'Storage', value: 18, color: 'info' },
    { label: 'Bandwidth', value: 9, color: 'warning' },
]
const meta = {
    title: 'Element/ProgressGroup',
    component: ProgressGroup,
    args: { items: storage, max: 128, size: 'md', orientation: 'horizontal', color: 'primary' },
    argTypes: {
        color: { control: 'select', options: UI_COLORS },
        size: { control: 'select', options: PROGRESS_SIZES },
        orientation: { control: 'radio', options: UI_ORIENTATIONS },
        status: { control: 'boolean' },
        highlight: { control: 'boolean' },
        tooltip: { control: 'boolean' },
        max: { control: { type: 'number', min: 1 } },
    },
    render: args => () => h(ProgressGroup, { ...args, class: args.orientation === 'vertical' ? 'h-56' : 'w-96 max-w-full' }),
} satisfies Meta<typeof ProgressGroup>

/** Compare shares of a common capacity. */
export default meta

/** See how four categories share 128 GB of storage. */
export const Default: StoryObj<typeof meta> = {}

/** Omit icons to use matching color dots. */
export const Items: StoryObj<typeof meta> = { args: { items: resources, max: 100 } }

/** Set a capacity in the same units as the values. */
export const Max: StoryObj<typeof meta> = {
    args: { max: 512, items: [{ label: 'Used', value: 128 }, { label: 'Reserved', value: 64, color: 'neutral' }] },
}

/** Show the total used capacity as a percentage. */
export const Status: StoryObj<typeof meta> = { args: { status: true } }

/** Change the shared fill while keeping an explicit color on one item. */
export const Color: StoryObj<typeof meta> = {
    args: { color: 'neutral', items: [{ label: 'Local', value: 52 }, { label: 'Cloud', value: 31, color: 'info' }] },
}

/** Compare all seven thicknesses with the same three shares. */
export const Size: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid w-96 max-w-full gap-4' }, PROGRESS_SIZES.map(size =>
        h('div', { class: 'grid gap-2 text-sm' }, [size, h(ProgressGroup, {
            ...args, size, orientation: 'horizontal', items: resources.map(({ value, color }) => ({ value, color })),
        })]))),
}

/** Place the legend alongside a vertical track. */
export const Orientation: StoryObj<typeof meta> = { args: { orientation: 'vertical', status: true, tooltip: true, highlight: true } }

/** Display used and available capacity alongside the total percentage. */
export const StatusSlot: StoryObj<typeof meta> = {
    args: { highlight: true, tooltip: true },
    render: args => () => h(ProgressGroup, { ...args, orientation: 'horizontal', class: 'w-96 max-w-full', theme: { status: 'w-full justify-between' } }, {
        status: ({ percent }: { percent: number }) => [
            h('span', `${args.items?.reduce((sum, item) => sum + (item.value ?? 0), 0)} / ${args.max} GB`),
            h('span', `${percent}%`),
        ],
    }),
}

/** Replace percentages with each category's absolute size. */
export const ItemSlots: StoryObj<typeof meta> = {
    render: args => () => h(ProgressGroup, { ...args, class: 'w-96 max-w-full' }, {
        'item-trailing': ({ item }: { item: { value?: number } }) => `${item.value} GB`,
    }),
}

/** Use CSS colors directly for segments and legend markers. */
export const CustomColors: StoryObj<typeof meta> = {
    args: { status: true, items: [
        { label: 'Design', value: 36, color: 'var(--color-aster)', icon: 'layers' },
        { label: 'Engineering', value: 56, color: 'oklch(70.7% 0.165 254.624)' },
        { label: 'Research', value: 16, color: '#fbbf24' },
    ] },
}

/** Change the distribution and watch empty segments enter and leave the track. */
export const Allocation: StoryObj<typeof meta> = {
    render: args => {
        const expanded = ref<boolean>(false)
        return () => h('div', { class: 'grid w-96 max-w-full gap-5' }, [
            h(ProgressGroup, {
                ...args, status: true, orientation: 'horizontal', max: 100,
                items: resources.map((item, index) => ({ ...item, value: (expanded.value ? [38, 42, 20] : [54, 12, 0])[index] })),
            }),
            h(Button, { label: expanded.value ? 'Restore allocation' : 'Allocate capacity', onClick: () => { expanded.value = !expanded.value } }),
        ])
    },
}

/** Values above capacity share the track proportionally. */
export const Overflow: StoryObj<typeof meta> = { args: { max: 60, items: resources, status: true } }

/** Override the legend layout without changing the track. */
export const Theme: StoryObj<typeof meta> = {
    args: { theme: { list: 'grid grid-cols-1 gap-4 sm:grid-cols-2', item: 'bg-elevated rounded-lg p-3' } },
}

/** Hover or tab through the segments to isolate a category and its legend row. */
export const Highlight: StoryObj<typeof meta> = { args: { highlight: true } }

/** Follow the filled segments with a tooltip independent of highlighting. */
export const Tooltip: StoryObj<typeof meta> = { args: { tooltip: true } }

/** Move between segments to compare custom storage labels with the default percentage. */
export const SegmentTooltip: StoryObj<typeof meta> = {
    args: {
        highlight: true, tooltip: true,
        items: storage.map(item => ({
            ...item,
            tooltip: item.label === 'Media' ? true : `${item.label} / ${item.value} GB`,
        })),
    },
}
