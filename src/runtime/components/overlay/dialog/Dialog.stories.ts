import { useOverlay } from '@nuxt/ui/composables/useOverlay'
import { h, ref } from 'vue'
import Button from '../../element/button/Button.vue'
import Field from '../../form/field/Field.vue'
import { COMMAND_PALETTE_GROUPS } from '../../navigation/command-palette/CommandPalette.const'
import UICommandPalette from '../../navigation/command-palette/CommandPalette.vue'
import { DIALOG_REVISION } from './Dialog.const'
import Dialog from './Dialog.vue'
import type { ModelModifiers } from '@nuxt/ui'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const meta = {
    title: 'Overlay/Dialog',
    component: Dialog,
    args: DIALOG_REVISION,
    render: args => () => h(Dialog, args, {
        default: () => h(Button, { label: 'View revision' }),
        footer: ({ close }: { close: () => void }) => h(Button, { label: 'Done', onClick: close }),
    }),
} satisfies Meta<typeof Dialog>

/** Explore the dialog in either theme. */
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
                    const panel = overlay.create(Dialog, { destroyOnClose: true })
                    panel.open(args)
                },
            }

            return () => h(Button, { label: 'View revision', onClick: methods.open })
        },
    }),
}

/** Require an explicit close action. */
export const Persistent: StoryObj<typeof meta> = { args: { dismissible: false } }

/** Scroll the revision list while keeping the header and footer in view. */
export const Scrollable: StoryObj<typeof meta> = {
    render: args => () => h(Dialog, { ...args, scrollable: true }, {
        default: () => h(Button, { label: 'View history' }),
        body: () => Array.from({ length: 60 }, (_, index) => h('p', { class: 'py-2' }, `Revision ${60 - index}`)),
        footer: ({ close }: { close: () => void }) => h(Button, { label: 'Done', onClick: close }),
    }),
}

/** Retain an uncontrolled draft between visits. */
export const Unmount: StoryObj<typeof meta> = {
    render: args => () => h(Dialog, { ...args, unmountOnHide: false, portal: false }, {
        default: () => h(Button, { label: 'Edit draft' }),
        body: () => h(Field<UI.Icon.Name, string, ModelModifiers>, { 'aria-label': 'Draft', placeholder: 'Write a draft, close and reopen' }),
    }),
}

/** Preview title behavior. */
export const Title: StoryObj<typeof meta> = { args: { title: 'Deployment details', description: undefined } }

/** Preview description behavior. */
export const Description: StoryObj<typeof meta> = { args: { description: 'Review the changes before deploying.' } }

/** Preview close behavior. */
export const Close: StoryObj<typeof meta> = { args: { close: false } }

/** Preview close icon behavior. */
export const CloseIcon: StoryObj<typeof meta> = { args: { closeIcon: 'vadivam:arrow-left' } }

/** Preview transition behavior. */
export const Transition: StoryObj<typeof meta> = { args: { transition: false } }

/** Preview overlay behavior. */
export const Overlay: StoryObj<typeof meta> = { args: { overlay: false } }

/** Preview non modal behavior. */
export const NonModal: StoryObj<typeof meta> = { args: { modal: false, overlay: false } }

/** Preview fullscreen behavior. */
export const Fullscreen: StoryObj<typeof meta> = { args: { fullscreen: true } }

/** Drive the open model from the parent. */
export const Controlled: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const state = ref<{ open?: boolean }>({})

            return () => h(Dialog, {
                ...args,
                open: !!state.value.open,
                'onUpdate:open': (open: boolean) => { state.value.open = open || undefined },
            }, {
                default: () => h(Button, { label: state.value.open ? 'Open' : 'Show dialog' }),
            })
        },
    }),
}

/** Keep the parent open while inspecting a second panel. */
export const Nested: StoryObj<typeof meta> = {
    render: args => () => h(Dialog, args, {
        default: () => h(Button, { label: 'View revision' }),
        body: () => h(Dialog, { title: 'Build log', description: 'All checks passed.', close: true }, () => h(Button, { label: 'View details' })),
    }),
}

/** Use the footer slot for a distinct action. */
export const Footer: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const state = ref<{ open?: boolean }>({})

            return () => h(Dialog, {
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

/** Search grouped commands directly in the content slot. */
export const CommandPalette: StoryObj<typeof meta> = {
    render: args => {
        const open = ref<boolean>(false)
        return () => h(Dialog, {
            ...args, title: 'Commands', open: open.value,
            'onUpdate:open': (value: boolean) => { open.value = value },
        }, {
            default: () => h(Button, { label: 'Commands' }),
            content: () => h(UICommandPalette, { close: true, groups: COMMAND_PALETTE_GROUPS, onClose: () => { open.value = false } }),
        })
    },
}
