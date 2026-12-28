import { h, ref } from 'vue'
import { UI_COLORS } from '../../../ui.const'
import theme from '../../../ui.theme'
import Button from '../button/Button.vue'
import Ripple from './Ripple.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const meta = {
    title: 'Element/Ripple',
    component: Ripple,
    args: { color: theme.defaultVariants.color },
    argTypes: { theme: { control: 'object' }, color: { control: 'inline-radio', options: UI_COLORS } },
} satisfies Meta<typeof Ripple>

/** Preview independent waves on a native action surface. */
export default meta

/** Press repeatedly at different points or use Enter and Space for a centered wave. */
export const Default: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const ripple = ref<InstanceType<typeof Ripple>>()
            return () => h('button', {
                type: 'button',
                class: ['relative h-40 w-64 max-w-full cursor-pointer rounded-2xl font-medium focus-visible:outline-2 focus-visible:outline-offset-2', theme.variants.color[args.color ?? theme.defaultVariants.color].base],
                onClick: (event: MouseEvent) => ripple.value?.play(event),
            }, [
                h(Ripple, { ...args, ref: ripple }),
                h('span', { class: 'relative' }, 'Press anywhere'),
            ])
        },
    }),
}

/** Trigger independent waves across all button surfaces. */
export const Colors: StoryObj<typeof meta> = {
    render: () => () => h('div', { class: 'grid grid-cols-2 gap-3 sm:w-96' },
        UI_COLORS.map(color =>
            h(Button, { color, label: color, size: 'lg', block: true }))),
}

/** Trigger waves from the center even when the pointer is near an edge. */
export const Centered: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const ripple = ref<InstanceType<typeof Ripple>>()

            return () => h('button', {
                type: 'button',
                class: ['relative h-24 w-64 cursor-pointer rounded-2xl font-medium', theme.variants.color[args.color ?? theme.defaultVariants.color].base],
                onClick: () => ripple.value?.play(),
            }, [
                h(Ripple, { ...args, ref: ripple }),
                h('span', { class: 'relative' }, 'Press Enter or Space'),
            ])
        },
    }),
}
