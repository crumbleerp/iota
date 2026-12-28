import { h, ref } from 'vue'
import { BUTTON_VARIANTS } from '../../../storybook/const'
import { UI_COLORS, UI_ORIENTATIONS } from '../../../ui.const'
import { AVATAR_MARK, AVATAR_SIZES } from '../../element/avatar/Avatar.const'
import UIBadge from '../../element/badge/Badge.vue'
import UIIcon from '../../element/icon/Icon.vue'
import Profile from './User.vue'
import type { User } from './User.types'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const UIUser = Profile<UI.Icon.Name>
const meta = {
    title: 'Data/User',
    component: UIUser,
    args: {
        name: 'Mira Chen', description: 'Product designer', avatar: { color: 'primary' }, size: 'md', orientation: 'horizontal',
    },
    argTypes: {
        variant: { control: 'inline-radio', options: BUTTON_VARIANTS },
        color: { control: 'inline-radio', options: UI_COLORS },
        size: { control: 'select', options: AVATAR_SIZES },
        orientation: { control: 'inline-radio', options: UI_ORIENTATIONS },
        avatar: { control: 'object' },
        chip: { control: 'object' },
        badge: { control: 'object' },
        kbds: { control: 'object' },
        tooltip: { control: 'text' },
        name: { control: 'text' },
        description: { control: 'text' },
    },
} satisfies Meta<User.Props>

/** Compose a profile with the shared portrait, title and control accessories. */
export default meta

/** Derive initials from a name when no photo is provided. */
export const Default: StoryObj<User.Props> = {}

/** Display the name without reserving room for an avatar. */
export const Name: StoryObj<User.Props> = { args: { avatar: undefined, description: undefined } }

/** Add a role or contact detail below the name. */
export const Description: StoryObj<User.Props> = { args: { avatar: undefined } }

/** Load a theme-aware portrait with a local icon fallback. */
export const Avatar: StoryObj<User.Props> = {
    args: { name: 'Iota', description: 'Workspace', avatar: { src: AVATAR_MARK, loading: 'lazy', icon: 'user' } },
}

/** Show an animated presence indicator and a readable status. */
export const Chip: StoryObj<User.Props> = {
    args: { chip: { animated: true, position: 'bottom-right', color: 'success' }, description: 'Available' },
}

/** Compare the complete portrait scale and the compact inline caption. */
export const Size: StoryObj<User.Props> = {
    render: args => () => h('div', { class: 'grid gap-4' }, AVATAR_SIZES.map(size =>
        h(UIUser, { ...args, size, name: 'Mira Chen', description: size, chip: true }))),
}

/** Center the portrait above the caption. */
export const Orientation: StoryObj<User.Props> = { args: { orientation: 'vertical', size: '2xl', chip: true } }

/** Open an external profile by mouse or keyboard. */
export const Link: StoryObj<User.Props> = {
    args: { variant: 'ghost', color: 'neutral', name: 'xlsft', description: 'GitHub profile', to: 'https://github.com/xlsft', target: '_blank', trailingIcon: 'arrow-right', tooltip: 'Open GitHub profile' },
}

/** Select a reviewer using the same feedback as a button. */
export const Action: StoryObj<User.Props> = {
    render: args => ({
        setup() {
            const selected = ref<boolean>()
            return () => h(UIUser, {
                ...args, 'aria-pressed': !!selected.value, badge: selected.value ? 'Selected' : 'Assign',
                onClick: () => { selected.value = !selected.value || undefined },
            })
        },
    }),
}

/** Combine a role badge, shortcut and tooltip. */
export const Accessories: StoryObj<User.Props> = {
    args: { badge: { label: 'Owner', color: 'primary' }, kbds: ['meta', 'K'], tooltip: 'mira@example.com', chip: { color: 'success' } },
}

/** Pass several portraits to identify a team. */
export const AvatarGroup: StoryObj<User.Props> = {
    args: {
        name: 'Design team', description: 'Three members', size: 'lg',
        avatar: [{ alt: 'Mira Chen', color: 'primary' }, { alt: 'Sam Lee', color: 'info' }, { alt: 'Ada Kim', color: 'success' }],
    },
}

/** Replace the portrait and caption slots independently or supply the entire caption. */
export const Slots: StoryObj<User.Props> = {
    render: args => () => h('div', { class: 'grid gap-6' }, [
        h(UIUser, { ...args }, {
            avatar: () => h(UIIcon, { name: 'user', size: 24 }),
            name: () => h('span', { class: 'font-mono' }, '@mira'),
            description: () => 'Design systems',
        }),
        h(UIUser, { ...args }, { default: () => h(UIBadge, { label: 'Guest', variant: 'soft' }) }),
    ]),
}

/** Wrap long contact information within a narrow column. */
export const LongName: StoryObj<User.Props> = {
    render: args => () => h('div', { class: 'w-56 max-w-full' }, [
        h(UIUser, { ...args, name: 'Alexandra Montgomery', description: 'alexandra.montgomery@example.com' }),
    ]),
}

/** Customize name and description typography independently. */
export const Theme: StoryObj<User.Props> = {
    args: { theme: { name: 'font-mono', description: 'text-violet-800 dark:text-violet-200' }, name: '@mira' },
}
