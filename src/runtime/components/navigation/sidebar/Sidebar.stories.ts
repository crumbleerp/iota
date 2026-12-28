import { h, ref } from 'vue'
import { AVATAR_MARK } from '../../element/avatar/Avatar.const'
import Avatar from '../../element/avatar/Avatar.vue'
import Card from '../../element/card/Card.vue'
import Title from '../../element/title/Title.vue'
import Breadcrumbs from '../breadcrumbs/Breadcrumbs.vue'
import { MENU_ITEMS } from '../menu/Menu.const'
import { TREE_ITEMS } from '../tree/Tree.const'
import Tree from '../tree/Tree.vue'
import Sidebar from './Sidebar.vue'
import type { Menu } from '../menu/Menu.types'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const items: Menu.Item[] = MENU_ITEMS.map(({ label, icon, activeIcon, children }) => ({
    label, icon, activeIcon, value: label,
    children: children?.flat().map(({ label, icon }) => ({ label, icon })),
}))

const meta = {
    title: 'Navigation/Sidebar',
    component: Sidebar,
    args: {
        title: 'iota', description: 'Workspace', items,
        user: { name: 'Mira Chen', description: 'Administrator', avatar: { color: 'neutral' }, chip: { color: 'success' } },
    },
    argTypes: {
        variant: { control: 'inline-radio', options: ['sidebar', 'floating', 'mobile'] },
        side: { control: 'inline-radio', options: ['left', 'right'] },
    },
    render: args => ({
        setup() {
            const selected = ref<string | undefined>('Catalog')
            const expanded = ref<string | string[] | undefined>(['Projects'])
            return () => h('div', { class: 'story-viewport h-full w-full min-h-96 overflow-hidden rounded-2xl border border-current/15' }, [
                h(Sidebar, {
                    ...args, selected: selected.value, expanded: expanded.value,
                    'onUpdate:selected': value => { selected.value = value },
                    'onUpdate:expanded': value => { expanded.value = value },
                }, {
                    header: () => h('div', { class: 'flex items-center gap-2.5' }, [
                        h(Avatar<UI.Icon.Name>, { src: AVATAR_MARK, alt: 'iota' }),
                        h(Title, { title: args.title, description: args.description, size: 'sm', compact: true }),
                    ]),
                    toolbar: () => h(Breadcrumbs, { items: [{ label: 'iota' }, { label: selected.value }] }),
                    default: () => h('div', { class: 'grid gap-5 p-5' }, [
                        h(Title, { title: selected.value, size: 'lg' }),
                        h(Card, { title: 'Project files', variant: 'subtle' }, () => h(Tree, { items: TREE_ITEMS })),
                    ]),
                }),
            ])
        },
    }),
} satisfies Meta<typeof Sidebar>

/** Workspace navigation with independent panel and page scrolling. */
export default meta

/** Collapse the navigation to icons, then hover Projects to browse its children. */
export const Default: StoryObj<typeof meta> = {}

/** Float a rounded panel beside the workspace. */
export const Floating: StoryObj<typeof meta> = { args: { variant: 'floating' } }

/** Open navigation in a drawer and select a destination or drag the handle to dismiss. */
export const Mobile: StoryObj<typeof meta> = { args: { variant: 'mobile' } }

/** Switch between the page and navigation below the toolbar. */
export const Inline: StoryObj<typeof meta> = { args: { variant: 'mobile', mobileMode: 'inline' } }

/** Frame the entire workspace, including the toolbar, inside one rounded surface. */
export const Inset: StoryObj<typeof meta> = { args: { inset: true } }

/** Combine a floating panel on the right with an inset workspace. */
export const Right: StoryObj<typeof meta> = { args: { side: 'right', variant: 'floating', inset: true } }

/** Drag the inner edge or focus it and use the arrow keys, Home and End. */
export const Resizable: StoryObj<typeof meta> = { args: { resizable: true, inset: true } }

/** Restore the last desktop width and collapsed state after reloading. */
export const Persistent: StoryObj<typeof meta> = { args: { resizable: true, storageKey: 'iota.story.sidebar' } }
