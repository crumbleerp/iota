import { useOverlay } from '@nuxt/ui/composables/useOverlay'
import { h, onScopeDispose, ref } from 'vue'
import Button from '../../element/button/Button.vue'
import { COMMAND_PALETTE_GROUPS } from '../../navigation/command-palette/CommandPalette.const'
import UICommandPalette from '../../navigation/command-palette/CommandPalette.vue'
import Dialog from '../dialog/Dialog.vue'
import { DRAWER_LOG } from './Drawer.const'
import Drawer from './Drawer.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const meta = {
    title: 'Overlay/Drawer',
    component: Drawer,
    args: { title: 'Deployment log', description: 'Production / Revision 42' },
    render: args => () => h(Drawer, args, {
        default: () => h(Button, { label: 'View logs' }),
        body: () => h('pre', { class: 'font-mono text-sm' }, DRAWER_LOG),
    }),
} satisfies Meta<typeof Drawer>

/** Explore the drawer in either theme. */
export default meta

/** Open from an accessible button. */
export const Default: StoryObj<typeof meta> = {}

/** Let Nuxt UI own this instance until the exit transition finishes. */
export const Programmatic: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const overlay = useOverlay()
            const methods = {
                open() {
                    const panel = overlay.create(Drawer, { destroyOnClose: true })
                    panel.open(args)
                },
            }

            return () => h(Button, { label: 'View logs', onClick: methods.open })
        },
    }),
}

/** Open from the side on wider screens. */
export const Right: StoryObj<typeof meta> = { args: { direction: 'right' } }

/** Scale the page beneath the drawer. */
export const ScaleBackground: StoryObj<typeof meta> = {
    args: { shouldScaleBackground: true, setBackgroundColorOnScale: true },
    render: args => () => h('main', { 'data-vaul-drawer-wrapper': true, class: 'grid story-fill min-h-64 w-full place-items-center rounded-xl border border-default bg-elevated' }, [
        h(Drawer, args, () => h(Button, { label: 'View logs' })),
    ]),
    parameters: { layout: 'fullscreen' },
}

/** Use a drawer on phones and a dialog on larger screens. */
export const Responsive: StoryObj<typeof meta> = {
    render: () => ({
        setup() {
            const media = window.matchMedia('(min-width: 768px)')
            const state = ref<{ desktop?: boolean, open?: boolean }>({ desktop: media.matches || undefined })
            const methods = {
                resize() {
                    state.value.desktop = media.matches || undefined
                },
            }

            media.addEventListener('change', methods.resize)
            onScopeDispose(() => media.removeEventListener('change', methods.resize))

            return () => h(state.value.desktop ? Dialog : Drawer, {
                title: 'Revision details',
                description: 'Resize the viewport to switch panels.',
                close: state.value.desktop,
                open: !!state.value.open,
                'onUpdate:open': (open: boolean) => { state.value.open = open || undefined },
            }, () => h(Button, { label: 'View details' }))
        },
    }),
}

/** Preview title behavior. */
export const Title: StoryObj<typeof meta> = { args: { description: undefined } }

/** Preview description behavior. */
export const Description: StoryObj<typeof meta> = { args: { description: 'Latest build output for the catalog service.' } }

/** Preview direction behavior. */
export const Direction: StoryObj<typeof meta> = { args: { direction: 'left' } }

/** Preview inset behavior. */
export const Inset: StoryObj<typeof meta> = { args: { inset: true } }

/** Preview handle behavior. */
export const Handle: StoryObj<typeof meta> = { args: { direction: 'top' } }

/** Preview handle only behavior. */
export const HandleOnly: StoryObj<typeof meta> = { args: { handleOnly: true } }

/** Preview overlay behavior. */
export const Overlay: StoryObj<typeof meta> = { args: { overlay: false } }

/** Preview non modal behavior. */
export const NonModal: StoryObj<typeof meta> = { args: { modal: false, overlay: false } }

/** Drive the open model from the parent. */
export const Controlled: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const state = ref<{ open?: boolean }>({})

            return () => h(Drawer, {
                ...args,
                open: !!state.value.open,
                'onUpdate:open': (open: boolean) => { state.value.open = open || undefined },
            }, {
                default: () => h(Button, { label: state.value.open ? 'Open' : 'Show drawer' }),
            })
        },
    }),
}

/** Keep the parent open while inspecting a second panel. */
export const Nested: StoryObj<typeof meta> = {
    render: args => () => h(Drawer, args, {
        default: () => h(Button, { label: 'View revision' }),
        body: () => h(Drawer, { title: 'Build log', description: 'All checks passed.', nested: true }, () => h(Button, { label: 'View details' })),
    }),
}

/** Use the footer slot for a distinct action. */
export const Footer: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const state = ref<{ open?: boolean }>({})

            return () => h(Drawer, {
                ...args,
                open: !!state.value.open,
                'onUpdate:open': (open: boolean) => { state.value.open = open || undefined },
            }, {
                default: () => h(Button, { label: 'Review' }),
                footer: () => h(Button, { label: 'Done', onClick: () => { state.value.open = undefined } }),
            })
        },
    }),
}

/** Preview persistent behavior. */
export const Persistent: StoryObj<typeof meta> = { ...Footer, args: { dismissible: false } }

/** Preview no body styles behavior. */
export const NoBodyStyles: StoryObj<typeof meta> = { args: { noBodyStyles: true } }

/** Search grouped commands directly in the content slot. */
export const CommandPalette: StoryObj<typeof meta> = {
    render: args => {
        const open = ref<boolean>(false)
        return () => h(Drawer, {
            ...args, title: 'Commands', open: open.value,
            'onUpdate:open': (value: boolean) => { open.value = value },
        }, {
            default: () => h(Button, { label: 'Commands' }),
            content: () => h(UICommandPalette, { groups: COMMAND_PALETTE_GROUPS, onClose: () => { open.value = false } }),
        })
    },
}
