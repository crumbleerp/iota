import { h, shallowRef } from 'vue'
import { UI_COLORS, UI_SIZES } from '../../../ui.const'
import { BADGE_VARIANTS } from './Badge.const'
import UIBadge from './Badge.vue'
import type { Badge } from './Badge.types'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const BadgeLabel = UIBadge<UI.Icon.Name>
const meta = {
    title: 'Element/Badge',
    component: BadgeLabel,
    args: { label: 'Ready', color: 'success', variant: 'soft', size: 'md' },
    argTypes: {
        color: { control: 'select', options: UI_COLORS },
        size: { control: 'inline-radio', options: UI_SIZES },
        variant: { control: 'inline-radio', options: BADGE_VARIANTS },
    },
} satisfies Meta<Badge.Props>

/** Statuses, categories and counts. */
export default meta

/** Render a short status using the default slot. */
export const Default: StoryObj<Badge.Props> = {
    render: args => () => h(BadgeLabel, { ...args }, () => args.label),
}

/** Keep zero visible when there are no pending changes. */
export const Label: StoryObj<Badge.Props> = { args: { label: 0, color: 'neutral' } }

/** Compare the full semantic palette. */
export const Color: StoryObj<Badge.Props> = {
    args: { variant: 'solid' },
    render: args => () => h('div', { class: 'flex flex-wrap gap-2' }, UI_COLORS.map(color => h(BadgeLabel, { ...args, color, label: color }))),
}

/** Compare solid, outline, soft and subtle treatments. */
export const Variant: StoryObj<Badge.Props> = {
    render: args => () => h('div', { class: 'grid grid-cols-4 gap-2' }, UI_COLORS.flatMap(color =>
        BADGE_VARIANTS.map(variant => h(BadgeLabel, { ...args, color, variant, label: variant })))),
}

/** Check five heights with a leading icon. */
export const Size: StoryObj<Badge.Props> = {
    args: { icon: 'check' },
    render: args => () => h('div', { class: 'flex flex-wrap items-center gap-2' }, UI_SIZES.map(size => h(BadgeLabel, { ...args, size }))),
}

/** Use a named icon state with optional motion. */
export const Icon: StoryObj<Badge.Props> = { args: { label: 'Syncing', icon: { name: 'refresh', state: 'refreshing' }, color: 'info' } }

/** Place the icon after the label. */
export const TrailingIcon: StoryObj<Badge.Props> = { args: { label: 'Preview', icon: 'arrow-right', trailing: true, color: 'neutral' } }

/** Set both icon positions independently. */
export const LeadingIcon: StoryObj<Badge.Props> = { args: { label: 'Catalog', leadingIcon: 'folder', trailingIcon: 'check' } }

/** Render an icon without a caption and provide an accessible name. */
export const Square: StoryObj<Badge.Props> = { args: { label: undefined, icon: { name: 'check', label: 'Ready' }, square: true } }

/** Attach a portrait to a name. */
export const Avatar: StoryObj<Badge.Props> = { args: { label: 'Mira Chen', avatar: { alt: 'Mira Chen' }, color: 'neutral', variant: 'outline' } }

/** Compose a team label from multiple avatars. */
export const AvatarGroup: StoryObj<Badge.Props> = { args: { label: 'Design', avatar: [{ alt: 'Mira Chen' }, { alt: 'Alex Kim' }], color: 'neutral', size: 'lg' } }

/** Pair an animated dot with a status. */
export const Chip: StoryObj<Badge.Props> = { args: { label: 'Live', chip: { color: 'success', animated: true }, variant: 'outline' } }

/** Override the outer shape with a class. */
export const Class: StoryObj<Badge.Props> = { render: args => () => h(BadgeLabel, { ...args, class: 'rounded-full font-bold' }) }

/** Target the label and surface separately. */
export const Theme: StoryObj<Badge.Props> = {
    args: { label: 'rev-042', color: 'neutral', theme: { base: 'rounded-full', label: 'font-mono' } },
}

/** Toggle the notification status using the icon button or the keyboard. */
export const IconButton: StoryObj<Badge.Props> = {
    render: args => {
        const muted = shallowRef<boolean>()
        return () => h(BadgeLabel, {
            ...args, label: muted.value ? 'Muted' : 'Subscribed',
            trailingIcon: {
                name: muted.value ? 'plus' : 'minus',
                label: muted.value ? 'Subscribe' : 'Mute',
                onClick: () => { muted.value = muted.value ? undefined : true },
            },
        })
    },
}
