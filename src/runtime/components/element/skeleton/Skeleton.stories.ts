import { h, ref } from 'vue'
import Button from '../button/Button.vue'
import Card from '../card/Card.vue'
import Icon from '../icon/Icon.vue'
import SkeletonGroup from '../skeleton-group/SkeletonGroup.vue'
import Transition from '../transition/Transition.vue'
import { SKELETON_ELEMENTS } from './Skeleton.const'
import Skeleton from './Skeleton.vue'
import type { SkeletonProps } from '@nuxt/ui'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const methods = {
    renderPlaceholder(props: { as?: SkeletonProps['as'], theme?: SkeletonProps['ui'] }) {
        return h(SkeletonGroup, { key: 'placeholder', class: 'flex items-center gap-4', label: 'Loading project' }, { default: () => [
            h(Skeleton, { ...props, class: 'size-12 shrink-0 rounded-full' }),
            h('div', { class: 'grid flex-1 gap-2' }, [
                h(Skeleton, { ...props, class: 'h-4 w-full' }),
                h(Skeleton, { ...props, class: 'h-4 w-4/5' }),
            ]),
        ] })
    },
    renderProject() {
        return h('div', { key: 'project', class: 'flex items-center gap-4' }, [
            h('div', { class: 'grid size-12 shrink-0 place-items-center rounded-full bg-inverted text-inverted' }, [
                h(Icon, { name: 'layers', size: 24 }),
            ]),
            h('div', { class: 'grid gap-1' }, [
                h('p', { class: 'font-medium leading-6' }, 'Catalog'),
                h('p', { class: 'text-sm leading-5 opacity-70' }, 'Production / Frankfurt'),
            ]),
        ])
    },
}

const meta = {
    title: 'Element/Skeleton',
    component: Skeleton,
    args: { as: 'div' },
    argTypes: {
        as: { control: 'select', options: SKELETON_ELEMENTS },
        theme: { control: 'object' },
    },
    render: args => () => h('div', { class: 'w-64 sm:w-80' }, [methods.renderPlaceholder(args)]),
} satisfies Meta<typeof Skeleton>

/** Preview the same loading shapes on Linen and Soot. */
export default meta

/** Reserve a circular image and two lines of text. */
export const Default: StoryObj<typeof meta> = {}

/** Toggle the request state while keeping the card footprint fixed. */
export const InCard: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const state = ref<{ ready?: boolean }>({})
            return () => h(Card, { class: 'w-72 sm:w-96' }, {
                default: () => h('div', { class: 'relative', 'aria-busy': !state.value.ready }, [
                    h(Transition, {
                        variant: 'blur',
                        leaveActiveClass: 'absolute inset-0 blur-leave-active',
                    }, {
                        default: () => state.value.ready ? methods.renderProject() : methods.renderPlaceholder(args),
                    }),
                ]),
                footer: () => h(Button, {
                    variant: 'soft', size: 'sm', block: true,
                    label: state.value.ready ? 'Show loading state' : 'Show project',
                    onClick: () => { state.value.ready = state.value.ready ? undefined : true },
                }),
            })
        },
    }),
}

/** Use the default slot to reserve space with intrinsic typography. */
export const Text: StoryObj<typeof meta> = {
    args: { as: 'span' },
    render: args => () => h(Skeleton, { ...args, class: 'inline-block' }, {
        default: () => h('span', { class: 'invisible font-mono text-sm' }, 'Revision 042'),
    }),
}

/** Override the radius of each line while keeping the image circular. */
export const Theme: StoryObj<typeof meta> = {
    args: { theme: { base: 'rounded-full' } },
}
