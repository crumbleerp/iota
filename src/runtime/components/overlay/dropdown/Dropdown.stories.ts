import { defineShortcuts, extractShortcuts } from '@nuxt/ui/composables/defineShortcuts'
import { useOverlay } from '@nuxt/ui/composables/useOverlay'
import { h, ref } from 'vue'
import Button from '../../element/button/Button.vue'
import Switch from '../../form/switch/Switch.vue'
import { LOCATIONS } from '../popover/Popover.utils'
import { DROPDOWN_ITEMS } from './Dropdown.const'
import Dropdown from './Dropdown.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const meta = {
    title: 'Overlay/Dropdown',
    component: Dropdown,
    argTypes: { location: { control: 'select', options: LOCATIONS } },
    args: { items: DROPDOWN_ITEMS },
    render: args => () => h(Dropdown, args, {
        default: () => h(Button, { label: 'Environment', trailingIcon: 'chevron-down' }),
    }),
} satisfies Meta<typeof Dropdown>

/** Explore the dropdown in either theme. */
export default meta

/** Open from an accessible button. */
export const Default: StoryObj<typeof meta> = {}

/** Show a disabled action beside the available ones. */
export const DisabledItem: StoryObj<typeof meta> = {
    args: { items: [{ label: 'View logs' }, { label: 'Restart', disabled: true }] },
}

/** Anchor a one-shot panel to an existing button through the Nuxt overlay provider. */
export const Programmatic: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const overlay = useOverlay()
            const methods = {
                async open(event: MouseEvent) {
                    const reference = event.currentTarget
                    if (!(reference instanceof HTMLElement)) return
                    const panel = overlay.create(Dropdown, { destroyOnClose: true })
                    const instance = panel.open({ ...args, content: { reference } })
                    await instance.result
                    reference.focus()
                },
            }

            return () => h(Button, { label: 'Environment', onClick: methods.open })
        },
    }),
}

/** Preview filter behavior. */
export const Filter: StoryObj<typeof meta> = { args: { filter: { placeholder: 'Find environment' } } }

/** Align the menu using the same location syntax as Popover. */
export const Location: StoryObj<typeof meta> = { args: { location: 'top start', arrow: true } }

/** Preview arrow behavior. */
export const Arrow: StoryObj<typeof meta> = { args: { arrow: true } }

/** Preview size behavior. */
export const Size: StoryObj<typeof meta> = { args: { size: 'lg' } }

/** Preview non modal behavior. */
export const NonModal: StoryObj<typeof meta> = { args: { modal: false } }

/** Preview disabled behavior. */
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true } }

/** Preview color items behavior. */
export const ColorItems: StoryObj<typeof meta> = { args: { items: [{ label: 'Deploy', color: 'success' }, { label: 'Delete', color: 'error' }] } }

/** Preview filter items behavior. */
export const FilterItems: StoryObj<typeof meta> = { args: { filter: true, items: [{ label: 'Projects', filter: true, children: [{ label: 'Catalog' }, { label: 'API' }] }] } }

/** Preview filter fields behavior. */
export const FilterFields: StoryObj<typeof meta> = { args: { filter: true, filterFields: ['label', 'description'], items: [{ label: 'Catalog', description: 'Production' }, { label: 'API', description: 'Staging' }] } }

/** Preview trigger width behavior. */
export const TriggerWidth: StoryObj<typeof meta> = { args: { theme: { content: 'popup-width' } } }

/** Drive the open model from the parent. */
export const Controlled: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const state = ref<{ open?: boolean }>({})

            return () => h(Dropdown, {
                ...args,
                open: !!state.value.open,
                'onUpdate:open': (open: boolean) => { state.value.open = open || undefined },
            }, {
                default: () => h(Button, { label: state.value.open ? 'Open' : 'Show dropdown' }),
            })
        },
    }),
}

/** Place the panel beside the start of its trigger. */
export const Content: StoryObj<typeof meta> = {
    render: args => () => h(Dropdown, { ...args, content: { side: 'top', align: 'start', sideOffset: 12 } }, {
        default: () => h(Button, { label: 'Revision' }),
    }),
}

/** Keep checkbox selection visible while toggling columns. */
export const CheckboxItems: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const state = ref<Record<string, boolean>>({ Author: true })
            return () => h(Dropdown, {
                ...args,
                items: ['Author', 'Duration'].map(label => ({
                    label,
                    type: 'checkbox' as const,
                    checked: !!state.value[label],
                    onSelect: (event: Event) => event.preventDefault(),
                    onUpdateChecked: (checked: boolean) => { state.value[label] = checked },
                })),
            }, () => h(Button, { label: 'Columns' }))
        },
    }),
}

/** Render a project summary inside a named item slot. */
export const CustomSlot: StoryObj<typeof meta> = {
    render: args => () => h(Dropdown, { ...args, items: [{ slot: 'project', label: 'Catalog' }, { label: 'Settings' }] }, {
        default: () => h(Button, { label: 'Projects' }),
        project: () => h('span', { class: 'font-medium' }, 'Catalog / Production'),
    }),
}

/** Change a preference without closing the dropdown. */
export const SwitchItems: StoryObj<typeof meta> = {
    render: args => {
        const enabled = ref<boolean>(true)
        return () => h(Dropdown, { ...args, items: [] }, {
            default: () => h(Button, { label: 'Preferences' }),
            panel: () => h(Switch<boolean, 'check'>, {
                label: 'Notifications', class: 'p-3', checkedIcon: 'check', modelValue: enabled.value,
                'onUpdate:modelValue': value => { enabled.value = value },
            }),
        })
    },
}

/** Use the same shortcuts for menu items and keyboard actions. */
export const ExtractShortcuts: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const state = ref<{ selected?: string }>({})
            const items = ['Production', 'Staging'].map(label => ({
                label,
                kbds: ['shift', label.charAt(0).toLowerCase()],
                onSelect: () => { state.value.selected = label },
            }))

            defineShortcuts(extractShortcuts(items))

            return () => h(Dropdown, { ...args, items }, () => h(Button, { label: state.value.selected ?? 'Environment' }))
        },
    }),
}

/** Follow a command through three independently positioned panels. */
export const Nested: StoryObj<typeof meta> = {
    args: {
        items: [
            { label: 'Project', icon: 'folder', children: [
                { label: 'Deploy', children: [{ label: 'Production' }, { label: 'Preview' }] },
                { label: 'Logs', icon: 'activity' },
            ] },
            { label: 'Settings', icon: 'settings' },
        ],
    },
}

/** Switch between independently mounted menus. */
export const Morph: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'flex gap-2' }, ['Environment', 'Activity'].map((label, index) =>
        h(Dropdown, { ...args, items: index ? [{ label: 'Deployments' }, { label: 'Logs' }] : args.items }, () => h(Button, { label, variant: 'ghost' })))),
}

/** Inherit trigger behavior from UIPopover. */
export const Hover: StoryObj<typeof meta> = { args: { mode: 'hover', openDelay: 150, closeDelay: 200, arrow: true } }

/** Drag a row or use Alt and the arrow keys to reorder siblings. */
export const DragAndDrop: StoryObj<typeof meta> = {
    args: { drag: { move: true } },
}
