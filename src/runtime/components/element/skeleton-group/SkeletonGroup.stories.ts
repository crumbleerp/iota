import { h } from 'vue'
import Card from '../card/Card.vue'
import Skeleton from '../skeleton/Skeleton.vue'
import { SKELETON_GROUP_WIDTHS } from './SkeletonGroup.const'
import SkeletonGroup from './SkeletonGroup.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const methods = {
    renderRow(width: string) {
        return h('div', { class: 'flex items-center gap-4' }, [
            h(Skeleton, { class: 'size-12 shrink-0 rounded-full' }),
            h('div', { class: 'grid flex-1 gap-2' }, [
                h(Skeleton, { class: ['h-4', width] }),
                h(Skeleton, { class: 'h-3 w-1/2' }),
            ]),
        ])
    },
}

const meta = {
    title: 'Element/SkeletonGroup',
    component: SkeletonGroup,
    args: { label: 'Loading projects' },
    render: args => () => h(Card, { class: 'w-72 sm:w-96' }, {
        default: () => h(SkeletonGroup, { ...args, class: 'grid gap-5' }, {
            default: () => SKELETON_GROUP_WIDTHS.map(methods.renderRow),
        }),
    }),
} satisfies Meta<typeof SkeletonGroup>

/** Inspect one ripple across all rows. */
export default meta

/** Use a single loading announcement for the collection. */
export const Default: StoryObj<typeof meta> = {}

/** Resize the preview to check the clip against uneven columns. */
export const Grid: StoryObj<typeof meta> = {
    render: args => () => h(SkeletonGroup, { ...args, class: 'grid w-72 grid-cols-3 gap-3 sm:w-96' }, {
        default: () => [
            h(Skeleton, { class: 'col-span-2 h-28' }),
            h(Skeleton, { class: 'h-28' }),
            h(Skeleton, { class: 'h-20' }),
            h(Skeleton, { class: 'col-span-2 h-20' }),
        ],
    }),
}
