import { h } from 'vue'
import { UI_COLORS, UI_ORIENTATIONS } from '../../../ui.const'
import { PROGRESS_ANIMATIONS, PROGRESS_SIZES } from './Progress.const'
import Progress from './Progress.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const meta = {
    title: 'Element/Progress',
    component: Progress,
    args: { label: 'Deployment', modelValue: 60, max: 100, size: 'md', color: 'primary', orientation: 'horizontal' },
    argTypes: {
        modelValue: { control: { type: 'range', min: 0, max: 100 } },
        size: { control: 'select', options: PROGRESS_SIZES },
        color: { control: 'select', options: UI_COLORS },
        orientation: { control: 'radio', options: UI_ORIENTATIONS },
        animation: { control: 'select', options: PROGRESS_ANIMATIONS },
        inverted: { control: 'boolean' },
        status: { control: 'boolean' },
    },
    render: args => () => h('div', { class: args.orientation === 'vertical' ? 'h-64' : 'w-80 max-w-full' }, [h(Progress, args)]),
} satisfies Meta<typeof Progress>

/** Inspect value, orientation and color independently. */
export default meta

/** Drag the value control to preview transitions. */
export const Default: StoryObj<typeof meta> = {}

/** Show the current percentage next to the indicator. */
export const Status: StoryObj<typeof meta> = { args: { status: true } }

/** Use a moving segment while the total is unknown. */
export const Indeterminate: StoryObj<typeof meta> = { args: { modelValue: undefined, animation: 'liquid' } }

/** Fill from the top of a fixed-height container. */
export const Vertical: StoryObj<typeof meta> = { args: { orientation: 'vertical', status: true } }

/** Map numeric values to deployment stages. */
export const Steps: StoryObj<typeof meta> = {
    args: { max: ['Queued', 'Building', 'Deploying', 'Ready'], modelValue: 2 },
    argTypes: { modelValue: { control: { type: 'range', min: 0, max: 3, step: 1 } } },
}

/** Compare each semantic fill on the active canvas. */
export const Colors: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid w-80 max-w-full gap-4' }, UI_COLORS.map(color =>
        h('div', { class: 'grid gap-2 text-sm' }, [color, h(Progress, { ...args, orientation: 'horizontal', color, label: color })]))),
}

/** Compare all track sizes. */
export const Sizes: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid w-80 max-w-full gap-4' }, PROGRESS_SIZES.map(size =>
        h('div', { class: 'grid gap-2 text-sm' }, [size, h(Progress, { ...args, orientation: 'horizontal', size, label: size })]))),
}

/** Express progress in completed tasks instead of percentages. */
export const Max: StoryObj<typeof meta> = {
    args: { modelValue: 3, max: 4, status: true, label: 'Completed tasks' },
    argTypes: { modelValue: { control: { type: 'range', min: 0, max: 4, step: 1 } } },
}

/** Fill from the opposite edge. Change orientation to compare both axes. */
export const Inverted: StoryObj<typeof meta> = {
    args: { inverted: true, status: true },
}

/** Pin the value to the end of the track instead of following the fill. */
export const FixedStatus: StoryObj<typeof meta> = {
    args: { status: true, theme: { status: 'w-full' } },
}

/** Format the status slot with the same units announced to screen readers. */
export const CustomStatus: StoryObj<typeof meta> = {
    args: { label: 'Storage used', modelValue: 24, max: 64 },
    argTypes: { modelValue: { control: { type: 'range', min: 0, max: 64, step: 1 } } },
    render: args => () => h('div', { class: 'w-80 max-w-full' }, [
        h(Progress, {
            ...args,
            orientation: 'horizontal',
            theme: { status: 'w-full justify-between' },
            getValueText: (value, max) => `${value} of ${max} GB`,
        }, {
            status: ({ percent }: { percent?: number }) => [
                h('span', `${args.modelValue} / ${args.max} GB`),
                h('span', `${percent}%`),
            ],
        }),
    ]),
}

/** Compare the Iota motion with each Nuxt UI animation. */
export const Animations: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid w-80 max-w-full gap-5' }, PROGRESS_ANIMATIONS.map(animation =>
        h('div', { class: 'grid gap-2 text-sm' }, [
            animation,
            h(Progress, { ...args, animation, label: animation, orientation: 'horizontal', modelValue: undefined }),
        ]))),
}

/** Show an unknown total on the vertical axis. */
export const VerticalIndeterminate: StoryObj<typeof meta> = {
    args: { modelValue: undefined, orientation: 'vertical' },
}
