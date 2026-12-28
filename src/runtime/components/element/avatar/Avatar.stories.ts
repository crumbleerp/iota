import { createVNode, h } from 'vue'
import { UI_COLORS } from '../../../ui.const'
import { AVATAR_MARK, AVATAR_SIZES } from './Avatar.const'
import AvatarImage from './Avatar.vue'
import type { Avatar } from './Avatar.types'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const UIAvatar = AvatarImage<'user'>

const meta = {
    title: 'Element/Avatar',
    component: UIAvatar,
    args: { size: '3xl', color: 'neutral', alt: 'Sam Lee' },
    argTypes: {
        size: { control: 'select', options: AVATAR_SIZES },
        color: { control: 'select', options: UI_COLORS },
        alt: { control: 'text' },
        src: { control: 'object' },
        text: { control: 'text' },
        icon: { control: 'text' },
        chip: { control: 'object' },
    },
} satisfies Meta<Avatar.Props<'user'>>

/** Identity images and local fallbacks. */
export default meta

/** Display the Iota mark from a local image. */
export const Default: StoryObj<Avatar.Props<'user'>> = { args: { src: AVATAR_MARK, alt: 'Iota' } }

/** Load an image lazily with the native image element. */
export const Src: StoryObj<Avatar.Props<'user'>> = { args: { ...Default.args, loading: 'lazy', as: { img: 'img' } } }

/** Compare the nine sizes from 16 to 48 pixels. */
export const Size: StoryObj<Avatar.Props<'user'>> = {
    render: args => () => h('div', { class: 'flex flex-wrap items-center justify-center gap-3' },
        AVATAR_SIZES.map(size => createVNode(UIAvatar, { ...args, size }))),
}

/** Use a Vadivam glyph when a photo is unavailable. */
export const Icon: StoryObj<Avatar.Props<'user'>> = { args: { icon: 'user', color: 'primary' } }

/** Supply a short label instead of initials. */
export const Text: StoryObj<Avatar.Props<'user'>> = { args: { text: '+1' } }

/** Derive initials from the accessible name. */
export const Alt: StoryObj<Avatar.Props<'user'>> = { args: { alt: 'Mira Chen' } }

/** Compare the semantic fallback colors. */
export const Color: StoryObj<Avatar.Props<'user'>> = {
    render: args => () => h('div', { class: 'flex flex-wrap items-center justify-center gap-3' },
        UI_COLORS.map(color => createVNode(UIAvatar, { ...args, color }))),
}

/** Attach an animated presence indicator to the avatar. */
export const Chip: StoryObj<Avatar.Props<'user'>> = {
    args: { alt: 'Sam Lee', color: 'primary', chip: { inset: true, animated: true, color: 'success', size: 'xl' } },
}

/** Hover or focus the avatar to read the full name. */
export const WithTooltip: StoryObj<Avatar.Props<'user'>> = {
    args: { tooltip: true },
}

/** Clip the image to a continuous rounded square. */
export const WithMask: StoryObj<Avatar.Props<'user'>> = {
    args: { ...Default.args, theme: { root: 'rounded-none avatar-mask' } },
}

/** Show initials after a broken image and retry when the source changes. */
export const Fallback: StoryObj<Avatar.Props<'user'>> = { args: { src: 'data:image/png;base64,AA==' } }

/** Customize the silhouette and fallback label with theme slots. */
export const Theme: StoryObj<Avatar.Props<'user'>> = {
    args: { color: 'info', theme: { root: 'rounded-lg', fallback: 'font-mono' } },
}
