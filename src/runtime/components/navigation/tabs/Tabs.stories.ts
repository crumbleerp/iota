import { h, ref } from 'vue'
import { BUTTON_VARIANTS } from '../../../storybook/const'
import { useCycle } from '../../../storybook/utils/cycle'
import { Draft } from '../../../storybook/utils/draft'
import { UI_COLORS, UI_ORIENTATIONS, UI_SIZES } from '../../../ui.const'
import Button from '../../element/button/Button.vue'
import Field from '../../form/field/Field.vue'
import { MENU_PEOPLE } from '../menu/Menu.const'
import { TABS_ITEMS } from './Tabs.const'
import Tabs from './Tabs.vue'
import type { Tabs as Navigation } from './Tabs.types'
import type { ModelModifiers } from '@nuxt/ui'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const meta = {
    title: 'Navigation/Tabs',
    component: Tabs,
    args: { items: TABS_ITEMS, label: 'Project', variant: 'soft', size: 'md', color: 'primary', orientation: 'horizontal' },
    argTypes: {
        variant: { control: 'select', options: BUTTON_VARIANTS },
        color: { control: 'select', options: UI_COLORS },
        size: { control: 'select', options: UI_SIZES },
        orientation: { control: 'select', options: UI_ORIENTATIONS },
    },
} satisfies Meta<typeof Tabs>

/** Navigate local panels through Menu. */
export default meta

/** Use the arrow keys to switch between project panels. */
export const Default: StoryObj<typeof meta> = {}

/** Switch panels every 1.5 seconds, clear the selection for one interval and return to Overview. */
export const Cycle: StoryObj<typeof meta> = {
    args: { allowEmpty: true, theme: { root: 'w-96 max-w-full', panels: 'min-h-12' } },
    render: args => ({
        setup() {
            const selected = useCycle(TABS_ITEMS.map(item => item.value!))
            return () => h(Tabs, {
                ...args, modelValue: selected.value,
                'onUpdate:modelValue': value => { selected.value = value },
            })
        },
    }),
}

/** Skip disabled tabs when moving focus. */
export const Items: StoryObj<typeof meta> = {
    args: { items: TABS_ITEMS.map(item => ({ ...item, disabled: item.value === 'activity' })) },
}

/** Render the tab list without panels. */
export const Content: StoryObj<typeof meta> = { args: { content: false } }

/** Enter a draft and switch tabs to verify that the input stays mounted. */
export const Unmount: StoryObj<typeof meta> = {
    args: { unmountOnHide: false },
    render: args => ({
        setup: () => () => h(Tabs, args, {
            content: ({ item }: { item: Navigation.Item }) => h(Draft, { 'aria-label': item.label, placeholder: item.label }),
        }),
    }),
}

/** Apply a semantic color to the selected item. */
export const Color: StoryObj<typeof meta> = { args: { color: 'success' } }

/** Compare the same selected-item variants as Menu. */
export const Variant: StoryObj<typeof meta> = {
    render: args => ({
        setup: () => () => h('div', { class: 'grid max-w-full gap-5 lg:grid-cols-2' }, BUTTON_VARIANTS.map(variant =>
            h('section', { key: variant, class: 'flex min-w-0 flex-col gap-2' }, [
                h('h3', { class: 'px-2 font-mono text-sm text-muted' }, variant),
                h(Tabs, { ...args, label: variant, variant, content: false }),
            ]),
        )),
    }),
}

/** Scale the controls and their icons together. */
export const Size: StoryObj<typeof meta> = { args: { size: 'lg' } }

/** Navigate a vertical list with Up and Down. */
export const Orientation: StoryObj<typeof meta> = { args: { orientation: 'vertical' } }

/** Move focus first, then confirm with Enter or Space. */
export const Manual: StoryObj<typeof meta> = { args: { activationMode: 'manual' } }

/** Select a panel from outside the tab list. */
export const Controlled: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const value = ref<string | number>('overview')
            return () => h('div', { class: 'flex flex-col items-start gap-4' }, [
                h(Tabs, { ...args, modelValue: value.value, 'onUpdate:modelValue': next => { value.value = next ?? TABS_ITEMS[0]?.value ?? 0 } }),
                h(Button, { label: 'View activity', onClick: () => { value.value = 'activity' } }),
            ])
        },
    }),
}

/** Store the selected panel in the preview route query. */
export const RouteQuery: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const url = new URL(window.location.href)
            return () => h(Tabs, {
                ...args, defaultValue: url.searchParams.get('tab') ?? undefined,
                'onUpdate:modelValue': tab => {
                    if (tab === undefined) return
                    url.searchParams.set('tab', String(tab))
                    window.history.replaceState(window.history.state, '', url)
                },
            })
        },
    }),
}

/** Use the shared content slot to render each panel. */
export const ContentSlot: StoryObj<typeof meta> = {
    render: args => ({
        setup: () => () => h(Tabs, args, {
            content: ({ item }: { item: Navigation.Item }) => h('p', { class: 'text-muted' }, item.content),
        }),
    }),
}

/** Place the navigation below the active panel. */
export const BottomTabBar: StoryObj<typeof meta> = { args: { theme: { root: 'flex-col-reverse', content: 'min-h-40' } } }

/** Replace just the settings panel with a named slot. */
export const CustomSlot: StoryObj<typeof meta> = {
    args: { defaultValue: 'settings', items: TABS_ITEMS.map(item => ({ ...item, slot: item.value === 'settings' ? 'settings' : undefined })) },
    render: args => ({
        setup: () => () => h(Tabs, args, {
            settings: () => h(Field<UI.Icon.Name, string, ModelModifiers>, { 'aria-label': 'Project name', defaultValue: 'Catalog' }),
        }),
    }),
}

/** Drag a row or use Alt and the arrow keys to reorder siblings. */
export const DragAndDrop: StoryObj<typeof meta> = {
    args: { drag: { move: true } },
}

/** Compare an individual and a team with their keyboard hints. */
export const Accessories: StoryObj<typeof meta> = {
    args: { size: 'sm', items: MENU_PEOPLE.map(({ label, value, avatar, badge, kbds, chip, tooltip }) => ({ label, value, avatar, badge, kbds, chip, tooltip, content: `Activity for ${label}` })) },
}
