import { defineShortcuts, extractShortcuts } from '@nuxt/ui/composables/defineShortcuts'
import { h, ref } from 'vue'
import { DROPDOWN_ITEMS } from '../dropdown/Dropdown.const'
import ContextMenu from './ContextMenu.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

/** Render a keyboard-accessible command target.
 * @param label Text shown in the target.
 * @returns The element used as the context trigger.
 */
function createZone(label = 'Right-click or press Shift + F10') {
    return h('div', { class: 'grid h-40 w-64 max-w-full place-items-center rounded-xl border border-default bg-elevated p-4 text-center text-sm outline-hidden hover:border-current/40 focus-visible:border-current' }, label)
}

const meta = {
    title: 'Overlay/ContextMenu',
    component: ContextMenu,
    args: { items: DROPDOWN_ITEMS },
    render: args => () => h(ContextMenu, args, { default: () => createZone() }),
} satisfies Meta<typeof ContextMenu>

/** Open a menu from the pointer or the focused region. */
export default meta

/** Right-click anywhere in the region, then open More. */
export const Default: StoryObj<typeof meta> = {}

/** Each region owns its own commands. */
export const Items: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'flex flex-wrap justify-center gap-4' }, [
        h(ContextMenu, { ...args, items: [{ label: 'Open folder', icon: 'folder' }, { label: 'Rename' }] }, () => createZone('Projects')),
        h(ContextMenu, { ...args, items: [{ label: 'Refresh', icon: 'refresh' }, { label: 'Clear history', color: 'error' }] }, () => createZone('Activity')),
    ]),
}

/** Compare compact and spacious rows with the size control. */
export const Size: StoryObj<typeof meta> = { args: { size: 'lg' } }

/** Allow interaction with the page outside the menu. */
export const NonModal: StoryObj<typeof meta> = { args: { modal: false } }

/** Leave the browser context menu available. */
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true } }

/** Keep the menu mounted between visits. */
export const Unmount: StoryObj<typeof meta> = { args: { unmountOnHide: false } }

/** Change visible columns without closing the menu. */
export const CheckboxItems: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const state = ref<Record<string, boolean>>({ Author: true })
            return () => h(ContextMenu, {
                ...args,
                items: ['Author', 'Duration'].map(label => ({
                    label, type: 'checkbox' as const, checked: !!state.value[label],
                    onSelect: (event: Event) => event.preventDefault(),
                    onUpdateChecked: (checked: boolean) => { state.value[label] = checked },
                })),
            }, () => createZone('Columns'))
        },
    }),
}

/** Distinguish destructive actions from ordinary commands. */
export const ColorItems: StoryObj<typeof meta> = {
    args: { items: [{ label: 'Deploy', color: 'success' }, { label: 'Delete', color: 'error' }] },
}

/** Synchronize the region label with the open model. */
export const Controlled: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const open = ref<boolean | undefined>()
            return () => h(ContextMenu, {
                ...args, open: !!open.value, 'onUpdate:open': (value: boolean) => { open.value = value || undefined },
            }, () => createZone(open.value ? 'Menu open' : 'Right-click to open'))
        },
    }),
}

/** Replace a row with a named item slot. */
export const CustomSlot: StoryObj<typeof meta> = {
    render: args => () => h(ContextMenu, { ...args, items: [{ label: 'Catalog', slot: 'project' }, { label: 'Settings' }] }, {
        default: () => createZone('Catalog'),
        project: () => h('strong', 'Catalog / Production'),
    }),
}

/** Run the same action from a menu or its keyboard shortcut. */
export const ExtractShortcuts: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const state = ref<{ selected?: string }>({})
            const items = ['Production', 'Staging'].map(label => ({
                label, kbds: ['shift', label.charAt(0).toLowerCase()],
                onSelect: () => { state.value.selected = label },
            }))
            defineShortcuts(extractShortcuts(items))
            return () => h(ContextMenu, { ...args, items }, () => createZone(state.value.selected ?? 'Environment'))
        },
    }),
}

/** Right-click near each corner, then open the nested menu. */
export const Edges: StoryObj<typeof meta> = {
    render: args => () => h(ContextMenu, args, () => h('div', {
        class: 'fixed inset-0 grid place-items-center text-sm outline-hidden focus-visible:bg-inverted/5',
    }, 'Right-click near any edge')),
}
