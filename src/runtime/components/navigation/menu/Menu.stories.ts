import { useIntervalFn } from '@vueuse/core'
import { h, ref } from 'vue'
import { BUTTON_VARIANTS } from '../../../storybook/const'
import { useCycle } from '../../../storybook/utils/cycle'
import { UI_ORIENTATIONS } from '../../../ui.const'
import Button from '../../element/button/Button.vue'
import Kbd from '../../element/kbd/Kbd.vue'
import { MENU_ITEMS as items, MENU_PEOPLE } from './Menu.const'
import Menu from './Menu.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const meta = {
    title: 'Navigation/Menu',
    component: Menu,
    args: { items, variant: 'soft' },
    argTypes: {
        orientation: { control: 'select', options: UI_ORIENTATIONS },
        variant: { control: 'select', options: BUTTON_VARIANTS },
        color: { control: 'select', options: ['neutral', 'primary', 'secondary', 'info', 'success', 'warning', 'error'] },
    },
} satisfies Meta<typeof Menu>

/** Links and navigation groups with a shared hover surface. */
export default meta

/** Move across the links or navigate with the arrow keys. */
export const Default: StoryObj<typeof meta> = {}

/** Select any row, including folders. Use the chevron to toggle a branch independently. */
export const Active: StoryObj<typeof meta> = {
    args: {
        orientation: 'vertical', defaultValue: ['projects', 'activity'], theme: { root: 'w-64' },
        items: items.map(item => ({
            ...item, to: undefined,
            children: item.children?.flat().map(child => ({ ...child, to: undefined })),
        })),
    },
}

/** Watch the selection move every 1.5 seconds, clear for one interval and return to Overview. */
export const Cycle: StoryObj<typeof meta> = {
    args: { orientation: 'vertical', theme: { root: 'w-64' } },
    render: args => ({
        setup() {
            const entries = items.slice(0, 3).map(({ label, icon, activeIcon }) => ({ label, icon, activeIcon, value: String(label) }))
            const selected = useCycle(entries.map(entry => entry.value))
            return () => h(Menu, {
                ...args, items: entries, selected: selected.value,
                'onUpdate:selected': value => { selected.value = value },
            })
        },
    }),
}

/** Combine labelled groups and disabled destinations. */
export const Items: StoryObj<typeof meta> = {
    args: { orientation: 'vertical', theme: { root: 'w-64' }, items: [[{ type: 'label', label: 'Workspace' }, ...items], [{ label: 'Billing', disabled: true }]] },
}

/** Open several vertical groups together. */
export const Orientation: StoryObj<typeof meta> = {
    args: { orientation: 'vertical', defaultValue: ['projects'], theme: { root: 'w-64' } },
}

/** Open one section at a time or select it again to collapse it. */
export const Single: StoryObj<typeof meta> = {
    args: { ...Orientation.args, type: 'single', defaultValue: 'projects' },
}

/** Keep only the icons and show labels on focus. */
export const Collapsed: StoryObj<typeof meta> = {
    args: { orientation: 'vertical', collapsed: true, tooltip: true, popover: true },
}

/** Alternate between a full menu and an icon rail. Pause to toggle the layout manually. */
export const CollapsedCycle: StoryObj<typeof meta> = {
    args: {
        orientation: 'vertical', tooltip: true, popover: true, defaultValue: ['projects'],
        items: items.map(item => ({
            ...item, active: false, to: undefined,
            children: item.children?.flat().map(child => ({ ...child, active: child.label === 'Catalog', to: undefined })),
        })),
    },
    render: args => ({
        setup() {
            const collapsed = ref<boolean>(false)
            const { pause, resume, isActive } = useIntervalFn(() => { collapsed.value = !collapsed.value }, 2000)
            return () => h('div', { class: 'flex w-64 max-w-full flex-col gap-4 self-start' }, [
                h('div', { class: 'flex items-center gap-2' }, [
                    h(Button, {
                        icon: { name: 'panel-left', state: collapsed.value ? 'narrow' : 'wide' },
                        'aria-label': collapsed.value ? 'Expand menu' : 'Collapse menu',
                        variant: 'ghost', color: 'neutral', size: 'sm',
                        onClick: () => { pause(); collapsed.value = !collapsed.value },
                    }),
                    h(Button, {
                        label: isActive.value ? 'Pause' : 'Resume', variant: 'soft', size: 'sm',
                        onClick: isActive.value ? pause : resume,
                    }),
                ]),
                h(Menu, { ...args, collapsed: collapsed.value }),
            ])
        },
    }),
}

/** Set the color of the selected link. */
export const Color: StoryObj<typeof meta> = { args: { color: 'success' } }

/** Compare the selected item across all button variants. */
export const Variant: StoryObj<typeof meta> = {
    render: args => ({
        setup: () => () => h('div', { class: 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3' }, BUTTON_VARIANTS.map(variant =>
            h('section', { key: variant, class: 'grid content-start gap-2' }, [
                h('h3', { class: 'px-2 font-mono text-sm text-muted' }, variant),
                h(Menu, { ...args, variant, orientation: 'vertical', theme: { root: 'w-56' } }),
            ]))),
    }),
}

/** Change the disclosure icon. */
export const TrailingIcon: StoryObj<typeof meta> = { args: { trailingIcon: 'plus' } }

/** Point at the active trigger. */
export const Arrow: StoryObj<typeof meta> = { args: { arrow: true, defaultValue: 'projects' } }

/** Stack children in a narrow panel. */
export const ContentOrientation: StoryObj<typeof meta> = { args: { ...Arrow.args, contentOrientation: 'vertical' } }

/** Align the viewport to the start of the trigger. */
export const Viewport: StoryObj<typeof meta> = { args: { ...ContentOrientation.args, viewport: { align: 'start' } } }

/** Keep the children mounted between visits. */
export const Unmount: StoryObj<typeof meta> = { args: { ...Orientation.args, unmountOnHide: false } }

/** Drive the expanded item from the owner. */
export const Controlled: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const state = ref<{ value?: string | string[] }>({})
            return () => h('div', { class: 'grid gap-5' }, [
                h(Button, { label: 'Open projects', onClick: () => { state.value.value = 'projects' } }),
                h(Menu, { ...args, modelValue: state.value.value, 'onUpdate:modelValue': value => { state.value.value = value } }),
            ])
        },
    }),
}

/** Give a single destination an explanatory tooltip. */
export const Tooltip: StoryObj<typeof meta> = {
    args: { items: items.map(item => item.active ? { ...item, tooltip: { text: 'Workspace overview', arrow: true } } : item) },
}

/** Configure an individual flyout on a collapsed rail. */
export const Popover: StoryObj<typeof meta> = {
    args: { ...Collapsed.args, items: items.map(item => item.children ? { ...item, popover: { arrow: true, content: { sideOffset: 12 } } } : item) },
}

/** Show unread activity on the leading icon. */
export const Chip: StoryObj<typeof meta> = {
    args: { defaultValue: ['projects', 'activity'],
        items: items.map(item => item.children?.length ? { ...item, chip: { color: 'error', inset: false } } : item) },
}

/** Show compact captions under the icons. */
export const CollapsedLabels: StoryObj<typeof meta> = {
    args: { ...Collapsed.args, tooltip: false, theme: { linkLabel: 'block text-xs' } },
}

/** Replace a single link body. */
export const CustomSlot: StoryObj<typeof meta> = {
    render: args => () => h(Menu, { ...args, items: [{ label: 'Iota', slot: 'brand' }, ...items.slice(1)] }, {
        brand: () => h('strong', 'Iota'),
    }),
}

/** Annotate the end of a row. */
export const TrailingSlot: StoryObj<typeof meta> = {
    render: args => () => h(Menu, { ...args, items: [{ label: 'Search', icon: 'search', slot: 'search' }, ...items] }, {
        'search-trailing': () => h('span', { class: 'flex gap-1' }, ['meta', 'K'].map(value => h(Kbd, { value, size: 'sm' }))),
    }),
}

/** Use the close callback supplied to the content slot. */
export const ContentSlot: StoryObj<typeof meta> = {
    render: args => () => h(Menu, { ...args, items: [{ label: 'Workspace', slot: 'workspace' }, ...items.slice(1)] }, {
        'workspace-content': ({ close }: { close: () => void }) => h('div', { class: 'grid gap-3 p-4' }, [
            h('strong', 'Catalog / Production'),
            h(Button, { label: 'Done', size: 'sm', onClick: close }),
        ]),
    }),
}

/** Drag Catalog between Deployments and Alerts, or move it back into Projects. */
export const DragAndDrop: StoryObj<typeof meta> = {
    args: {
        drag: { move: true }, orientation: 'vertical', theme: { root: 'w-64' },
        defaultValue: ['projects', 'activity'],
        items: items.map(item => item.children?.length
            ? { ...item, drag: { move: true, into: true }, children: item.children?.flat().map(child => ({
                ...child, drag: { move: true, into: !!child.children?.length },
                children: child.children?.flat().map(leaf => ({ ...leaf, drag: { move: true } })),
            })) }
            : { ...item, drag: { move: true } }),
    },
}

/** Compare an individual and a team with their keyboard hints. */
export const Accessories: StoryObj<typeof meta> = {
    args: { items: MENU_PEOPLE, orientation: 'vertical', theme: { root: 'w-64' } },
}

/** Select rows independently of navigation and expansion. */
export const Checkbox: StoryObj<typeof meta> = {
    args: { ...Orientation.args, checkbox: true },
}

/** Compare an explicit separator with the automatic break between groups. */
export const Separator: StoryObj<typeof meta> = {
    args: { orientation: 'vertical', theme: { root: 'w-64' }, items: [
        [{ label: 'Workspace', icon: 'layers' }, { type: 'separator' }, { label: 'Projects', icon: 'folder' }],
        [{ label: 'Settings', icon: 'settings' }],
    ] },
}
