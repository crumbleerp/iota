import { h } from 'vue'
import image from '../../../../../docs/identity/assets/motion/motion-03.svg?url'
import Preview from './Preview.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const meta = {
    title: 'Overlay/Preview',
    component: Preview,
    args: { src: image, alt: 'Settle easing study', title: 'Motion study' },
} satisfies Meta<typeof Preview>

/**
 *
 */
export default meta

/** Open the full image and press Escape to return to the thumbnail. */
export const Default: StoryObj<typeof meta> = {}

/** Use a text trigger when the image already appears in the article. */
export const Caption: StoryObj<typeof meta> = {
    render: args => () => h(Preview, args, { default: () => 'View the motion study' }),
}
