import { defineShortcuts } from '@nuxt/ui/composables/defineShortcuts'
import { h, ref } from 'vue'
import { Draft } from '../../../storybook/utils/draft'
import Button from '../button/Button.vue'
import Kbd from '../kbd/Kbd.vue'
import Title from '../title/Title.vue'
import { COLLAPSIBLE_CHEVRON } from './Collapsible.const'
import Collapsible from './Collapsible.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const methods = {
    renderTrigger({ open }: { open: boolean }) {
        return h(Button, {
            label: open ? 'Hide details' : 'Show details', variant: 'subtle', color: 'neutral',
            block: true, class: 'group', icon: { name: 'chevron-down', slot: 'trailing' },
            theme: { trailingIcon: COLLAPSIBLE_CHEVRON },
        })
    },
    renderContent() {
        return h(Title, { title: 'Production', description: 'Revision 42 is serving all traffic in Frankfurt.', size: 'sm', class: 'pt-3' })
    },
}

const meta = {
    title: 'Element/Collapsible',
    component: Collapsible,
    args: { unmountOnHide: true, disabled: false, class: 'w-72 max-w-full' },
    argTypes: {
        defaultOpen: { control: 'boolean' },
        disabled: { control: 'boolean' },
        unmountOnHide: { control: 'boolean' },
    },
    render: args => () => h(Collapsible, args, { default: methods.renderTrigger, content: methods.renderContent }),
} satisfies Meta<typeof Collapsible>

/** Reusable disclosures for actions and nested navigation. */
export default meta

/** Toggle deployment details with the button, Enter or Space. */
export const Default: StoryObj<typeof meta> = {}

/** Start expanded without playing an entrance animation. */
export const DefaultOpen: StoryObj<typeof meta> = { args: { defaultOpen: true } }

/** Type a branch name and reopen the panel to check that the draft survives. */
export const Unmount: StoryObj<typeof meta> = {
    args: { unmountOnHide: false, defaultOpen: true },
    render: args => () => h(Collapsible, args, {
        default: methods.renderTrigger,
        content: () => h('div', { class: 'pt-3' }, [h(Draft, { 'aria-label': 'Branch name', placeholder: 'Branch name' })]),
    }),
}

/** Disable the trigger and leave the current panel state unchanged. */
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true } }

/** Press O or use the trigger to control the same open state. */
export const Controlled: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const open = ref<boolean>(true)
            defineShortcuts({ o: () => { if (!args.disabled) open.value = !open.value } })
            return () => h(Collapsible, { ...args, open: open.value, 'onUpdate:open': (value: boolean) => { open.value = value } }, {
                default: () => h(Button, { variant: 'subtle', block: true, label: 'Deployment details' }, {
                    trailing: () => h(Kbd, { value: 'O', size: 'sm' }),
                }),
                content: methods.renderContent,
            })
        },
    }),
}

/** Rotate the chevron using the open state on the trigger. */
export const RotatingIcon: StoryObj<typeof meta> = {
    render: args => () => h(Collapsible, args, {
        default: () => h(Button, {
            class: 'group', label: 'Production', variant: 'ghost', block: true,
            icon: ['globe', { name: 'chevron-down', slot: 'trailing' }],
            theme: { trailingIcon: COLLAPSIBLE_CHEVRON },
        }),
        content: methods.renderContent,
    }),
}

/** Toggle the panel from a separate button linked by aria-controls. */
export const ExternalTrigger: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const open = ref<boolean>(false)
            return () => h('div', { class: 'w-72 max-w-full' }, [
                h(Button, {
                    label: 'Deployment details', 'aria-controls': 'deployment-details', 'aria-expanded': open.value,
                    disabled: args.disabled, onClick: () => { open.value = !open.value },
                }),
                h(Collapsible, { ...args, contentId: 'deployment-details', open: open.value }, { content: methods.renderContent }),
            ])
        },
    }),
}

/** Apply local spacing and a tinted background to the content. */
export const Theme: StoryObj<typeof meta> = {
    args: { theme: { content: 'mt-2 rounded-lg bg-elevated px-4 pb-3' } },
}
