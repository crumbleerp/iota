import { h, ref } from 'vue'
import { UI_COLORS, UI_ORIENTATIONS } from '../../../ui.const'
import UIButton from '../button/Button.vue'
import { CARD_VARIANTS } from '../card/Card.const'
import UIIcon from '../icon/Icon.vue'
import Alert from './Alert.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const Message = Alert<UI.Icon.Name>
const meta = {
    title: 'Element/Alert',
    component: Message,
    args: { title: 'Deployment complete', color: 'primary', variant: 'solid', orientation: 'vertical' },
    argTypes: {
        color: { control: 'select', options: UI_COLORS },
        variant: { control: 'inline-radio', options: CARD_VARIANTS },
        orientation: { control: 'inline-radio', options: UI_ORIENTATIONS },
        close: { control: 'boolean' },
    },
    render: args => () => h(Message, { ...args, class: 'mx-auto w-full max-w-lg' }),
} satisfies Meta<typeof Message>

const methods = {
    renderClose(args: Parameters<typeof Message>[0]) {
        const open = ref<boolean>(true)
        return () => h('div', { class: 'grid w-full max-w-lg gap-3' }, [
            h(Message, { ...args, open: open.value, 'onUpdate:open': value => { open.value = value } }),
            h(UIButton, { label: 'Show alert', disabled: open.value, variant: 'outline', size: 'sm', class: 'justify-self-start', onClick: () => { open.value = true } }),
        ])
    },
    renderActions(args: Parameters<typeof Message>[0]) {
        const state = ref<{ result?: string }>({})
        return () => h(Message, {
            ...args, class: 'mx-auto w-full max-w-xl',
            title: state.value.result ?? args.title,
            description: state.value.result ? undefined : args.description,
            actions: state.value.result
                ? [{ label: 'Reset', variant: 'outline', onClick: () => { state.value.result = undefined } }]
                : [
                    { label: 'Deploy', variant: 'solid', color: 'primary', onClick: () => { state.value.result = 'Revision 42 is live' } },
                    { label: 'Later', onClick: () => { state.value.result = 'Deployment postponed' } },
                ],
        })
    },
}

/** Show a contextual message with optional actions. */
export default meta

/** A short title can stand alone. */
export const Title: StoryObj<typeof meta> = {}

/** Add a second line to explain what changed. */
export const Description: StoryObj<typeof meta> = { args: { description: 'Revision 42 is serving all traffic in Frankfurt.' } }

/** Pair a status icon with a short message. */
export const Icon: StoryObj<typeof meta> = { args: { ...Description.args, icon: 'check', color: 'success', variant: 'soft' } }

/** Identify the person who requested a review. */
export const Avatar: StoryObj<typeof meta> = { args: { title: 'Mira Chen requested a review', description: 'Catalog / Revision 42', avatar: { alt: 'Mira Chen' }, variant: 'outline' } }

/** Compare every semantic surface in the selected variant. */
export const Color: StoryObj<typeof meta> = {
    args: { icon: 'bell', close: true },
    render: args => () => h('div', { class: 'grid w-full max-w-lg gap-3' }, UI_COLORS.map(color => h(Message, { ...args, color, title: color, key: color }))),
}

/** Compare the four Card surfaces. */
export const Variant: StoryObj<typeof meta> = {
    args: { ...Description.args, icon: 'bell', close: true },
    render: args => () => h('div', { class: 'grid w-full max-w-lg gap-3' }, CARD_VARIANTS.map(variant => h(Message, { ...args, variant, title: variant, key: variant }))),
}

/** Dismiss the alert and restore it with the same open model. */
export const Close: StoryObj<typeof meta> = { args: { ...Description.args, close: true }, render: methods.renderClose }

/** Swap the dismissal glyph while keeping the accessible button label. */
export const CloseIcon: StoryObj<typeof meta> = { args: { close: true, closeIcon: 'check', variant: 'outline' }, render: methods.renderClose }

/** Choose whether to publish the next revision. */
export const Actions: StoryObj<typeof meta> = {
    args: { title: 'Ready to deploy', description: 'Revision 42 passed all checks.', icon: 'check', variant: 'subtle' },
    render: methods.renderActions,
}

/** Place actions next to the message when space allows. */
export const Orientation: StoryObj<typeof meta> = { args: { ...Actions.args, orientation: 'horizontal' }, render: methods.renderActions }

/** Constrain the surface width with a root class. */
export const Class: StoryObj<typeof meta> = {
    args: { ...Description.args, variant: 'outline' },
    render: args => () => h(Message, { ...args, class: 'mx-auto max-w-xs' }),
}

/** Customize the title and icon through the theme prop. */
export const Theme: StoryObj<typeof meta> = { args: { ...Icon.args, theme: { title: 'font-mono', icon: 'size-6', root: 'rounded-2xl' } } }

/** Supply the leading content, both text lines, actions and dismissal control. */
export const Slots: StoryObj<typeof meta> = {
    args: { variant: 'outline' },
    render: args => () => h(Message, { ...args, class: 'mx-auto w-full max-w-lg' }, {
        leading: () => h(UIIcon, { name: 'folder' }),
        title: () => 'New project',
        description: () => 'Catalog is ready for review.',
        actions: () => h(UIButton, { label: 'View docs', size: 'xs', href: 'https://ui.nuxt.com/docs/components/alert', target: '_blank' }),
        close: ({ close }: { close: () => void }) => h(UIButton, { label: 'Dismiss', size: 'xs', variant: 'ghost', onClick: close }),
    }),
}
