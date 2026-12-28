import { createVNode, h } from 'vue'
import { UI_COLORS } from '../../../ui.const'
import { AVATAR_MARK, AVATAR_SIZES } from '../avatar/Avatar.const'
import Avatar from '../avatar/Avatar.vue'
import AvatarGroup from './AvatarGroup.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const members = [
    { alt: 'Sam Lee', color: 'neutral', status: 'success', label: 'Online' },
    { alt: 'Mira Chen', color: 'info', status: 'warning', label: 'Away' },
    { alt: 'Alex Kim', color: 'warning', status: 'error', label: 'Busy' },
] as const

const UIAvatar = Avatar<'user'>

const methods = {
    createTeam() {
        return [
            ...methods.createMembers(),
            createVNode(UIAvatar, { alt: 'Noa Park', color: 'success' }),
            createVNode(UIAvatar, { alt: 'Emi Ito', color: 'error' }),
        ]
    },
    createMembers() {
        return members.map(({ alt, color }) => createVNode(UIAvatar, { alt, color }))
    },
    createInitials() {
        return members.map(({ alt }) => createVNode(UIAvatar, { alt }))
    },
}

const meta = {
    title: 'Element/AvatarGroup',
    component: AvatarGroup,
    args: { size: '3xl', color: 'neutral' },
    argTypes: {
        loop: { control: 'boolean' },
        tooltip: { control: 'boolean' },
        size: { control: 'select', options: AVATAR_SIZES },
        color: { control: 'select', options: UI_COLORS },
        max: { control: { type: 'number', min: 0, step: 1 } },
    },
    render: args => () => h(AvatarGroup, args, () => [
        createVNode(UIAvatar, { src: AVATAR_MARK, alt: 'Iota', loading: 'lazy' }),
        ...methods.createInitials(),
    ]),
} satisfies Meta<typeof AvatarGroup>

/** Stack avatars and limit the visible members of a team. */
export default meta

/** Combine an image and initials in a single row. */
export const Default: StoryObj<typeof meta> = {}

/** Compare the same group at all nine avatar sizes. */
export const Size: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'flex max-w-xl flex-wrap items-center justify-center gap-6' },
        AVATAR_SIZES.map(size => h(AvatarGroup, { ...args, size }, methods.createMembers))),
}

/** Change max to reveal more members or show the remaining count. */
export const Max: StoryObj<typeof meta> = {
    args: { max: 2, color: 'neutral' },
    render: args => ({
        components: { AvatarGroup, UIAvatar },
        setup: () => ({ args, members }),
        template: '<AvatarGroup v-bind="args"><UIAvatar v-for="member in members" :key="member.alt" :alt="member.alt" /></AvatarGroup>',
    }),
}

/** Rotate five members through three places. Hover to pause the row. */
export const Loop: StoryObj<typeof meta> = {
    args: { loop: true, tooltip: true },
    render: args => () => h(AvatarGroup, args, methods.createTeam),
}

/** Limit the rotating window to two people without a counter. */
export const LoopMax: StoryObj<typeof meta> = {
    ...Loop,
    args: { loop: true, max: 2 },
}

/** Compare one rotating place with a team that has only one member. */
export const LoopSingle: StoryObj<typeof meta> = {
    args: { loop: true, max: 1, tooltip: true },
    render: args => () => h('div', { class: 'flex gap-6' }, [
        h(AvatarGroup, args, methods.createTeam),
        h(AvatarGroup, args, () => createVNode(UIAvatar, { alt: 'Sam Lee' })),
    ]),
}

/** Apply a single color to every fallback in the group. */
export const Color: StoryObj<typeof meta> = {
    args: { color: 'neutral' },
    render: args => () => h(AvatarGroup, args, methods.createInitials),
}

/** Hover or focus neighboring avatars to move the tooltip between members. */
export const WithTooltip: StoryObj<typeof meta> = {
    args: { tooltip: true },
    render: args => () => h(AvatarGroup, args, methods.createMembers),
}

/** Show individual presence with an animated chip for the online member. */
export const WithChip: StoryObj<typeof meta> = {
    render: args => () => h(AvatarGroup, args, () => members.map(({ alt, status, label }) =>
        createVNode(UIAvatar, {
            alt, 'aria-label': [alt, label].join(', '),
            chip: { color: status, animated: status === 'success', size: 'md' },
        }))),
}

/** Open a project profile using a mouse or keyboard. */
export const WithLink: StoryObj<typeof meta> = {
    render: args => () => h(AvatarGroup, args, () => ['nuxt', 'vuejs', 'vitejs'].map(name =>
        h('a', {
            href: `https://github.com/${name}`, target: '_blank', rel: 'noopener noreferrer',
            'aria-label': `Open ${name} on GitHub`, class: 'inline-flex outline-hidden interact:opacity-70',
        }, [createVNode(UIAvatar, { alt: name, text: name.slice(0, 2).toUpperCase() })]))),
}

/** Use the rounded square mask on every member. */
export const WithMask: StoryObj<typeof meta> = {
    args: { theme: { base: 'rounded-none avatar-mask me-1 first:me-0' } },
    render: args => () => h(AvatarGroup, args, methods.createMembers),
}

/** Frame the overlapping avatars on an elevated surface. */
export const Theme: StoryObj<typeof meta> = {
    args: { theme: { root: 'rounded-full bg-elevated p-1' } },
    render: args => () => h(AvatarGroup, args, methods.createMembers),
}
