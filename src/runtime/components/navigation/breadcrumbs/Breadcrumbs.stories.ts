import { h } from 'vue'
import { UI_COLORS } from '../../../ui.const'
import Button from '../../element/button/Button.vue'
import Dropdown from '../../overlay/dropdown/Dropdown.vue'
import { BREADCRUMBS_ITEMS } from './Breadcrumbs.const'
import Breadcrumbs from './Breadcrumbs.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const meta = {
    title: 'Navigation/Breadcrumbs',
    component: Breadcrumbs,
    args: { items: BREADCRUMBS_ITEMS },
    argTypes: {
        color: { control: 'select', options: UI_COLORS },
        separatorIcon: { control: 'object' },
    },
} satisfies Meta<typeof Breadcrumbs>

/** Show the current page within a hierarchy. */
export default meta

/** Hover a link or reach it with Tab to play its icon. */
export const Default: StoryObj<typeof meta> = {}

/** Compare linked ancestors, an unavailable destination and the current page. */
export const Items: StoryObj<typeof meta> = {
    args: { items: [
        { label: 'Workspace', to: '#workspace' },
        { label: 'Archive', to: '#archive', disabled: true },
        { label: 'Revisions' },
    ] },
}

/** Use an arrow in place of the directional chevron. */
export const SeparatorIcon: StoryObj<typeof meta> = { args: { separatorIcon: 'arrow-right' } }

/** Change the current destination color from Controls. */
export const Color: StoryObj<typeof meta> = { args: { color: 'success' } }

/** Provide a text separator that stays out of the accessible name. */
export const SeparatorSlot: StoryObj<typeof meta> = {
    render: args => () => h(Breadcrumbs, args, { separator: () => h('span', { class: 'font-mono' }, '/') }),
}

/** Open intermediate destinations from a compact dropdown. */
export const CustomSlot: StoryObj<typeof meta> = {
    args: { items: [
        BREADCRUMBS_ITEMS[0]!,
        { slot: 'parents', label: 'Parent folders' },
        { label: 'Catalog', to: '#catalog' },
        { label: 'Settings', icon: 'settings' },
    ] },
    render: args => () => h(Breadcrumbs, args, {
        parents: () => h(Dropdown, {
            items: [
                { label: 'Projects', icon: 'folder', to: '#projects' },
                { label: 'Production', icon: 'globe', to: '#production' },
            ],
        }, () => h(Button<'ellipsis'>, { icon: 'ellipsis', variant: 'ghost', size: 'sm', 'aria-label': 'Parent folders' })),
    }),
}

/** Use an avatar and read labels from a custom field. */
export const Avatar: StoryObj<typeof meta> = {
    args: { labelKey: 'name', items: [
        { name: 'Team', to: '#team' },
        { name: 'Sam Lee', avatar: { alt: 'Sam Lee' }, to: '#profile' },
        { name: 'Activity', icon: 'activity' },
    ] },
}

/** Keep the separator attached to the next item on small screens. */
export const Narrow: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'w-64 max-w-full' }, [h(Breadcrumbs, args)]),
}

/** Reverse the path and its chevrons for right-to-left navigation. */
export const Rtl: StoryObj<typeof meta> = {
    args: { items: [{ label: 'الرئيسية', to: '#home' }, { label: 'المشاريع', to: '#projects' }, { label: 'الإعدادات' }], separatorIcon: { name: 'chevron', state: 'left' } },
    render: args => () => h('div', { dir: 'rtl' }, [h(Breadcrumbs, args)]),
}

/** Focus each destination or hover it to see its description and shortcut. */
export const Tooltip: StoryObj<typeof meta> = {
    args: { items: [
        { label: 'Workspace', to: '#workspace', tooltip: 'All projects' },
        { label: 'Projects', to: '#projects', tooltip: { text: 'Browse projects', kbds: ['meta', 'p'], arrow: true } },
        { label: 'Catalog', tooltip: 'Current project' },
    ] },
}

/** Display shortcuts directly beside their destinations. */
export const Kbd: StoryObj<typeof meta> = {
    args: { items: [
        { label: 'Home', to: '#home', kbds: ['meta', 'h'] },
        { label: 'Search', to: '#search', kbds: ['meta', 'k'] },
        { label: 'Results' },
    ] },
}

/** Show a status on an icon and a presence indicator on an avatar. */
export const Chip: StoryObj<typeof meta> = {
    args: { items: [
        { label: 'Inbox', icon: 'bell', chip: { color: 'error', animated: true }, to: '#inbox' },
        { label: 'Mira', avatar: { alt: 'Mira Chen', chip: { color: 'success' } } },
    ] },
}

/** Combine team avatars, status, shortcuts and a trailing icon without custom slots. */
export const Accessories: StoryObj<typeof meta> = {
    args: { items: [
        { label: 'Team', avatar: [{ alt: 'Alex Kim' }, { alt: 'Mira Chen' }], tooltip: 'Project members', to: '#team' },
        { label: 'Inbox', leadingIcon: 'bell', chip: { color: 'error' }, kbds: ['meta', 'i'], tooltip: 'All messages', to: '#inbox' },
        { label: 'Release', badge: { label: 'Live', color: 'success' }, trailingIcon: 'check', tooltip: { text: 'Published', color: 'success' } },
    ] },
}
