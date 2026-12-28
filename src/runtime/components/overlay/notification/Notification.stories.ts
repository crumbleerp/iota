import { defineComponent, h, ref } from 'vue'
import { UI_COLORS, UI_ORIENTATIONS } from '../../../ui.const'
import UIButton from '../../element/button/Button.vue'
import { CARD_VARIANTS } from '../../element/card/Card.const'
import Notification from './Notification.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const Message = Notification<UI.Icon.Name>
const Repeatable = defineComponent({
    inheritAttrs: false,
    setup(_, { attrs }) {
        const open = ref(true)
        return () => h('div', { class: 'mx-auto grid w-full max-w-sm gap-3' }, [
            h(Message, { ...attrs, open: open.value, 'onUpdate:open': value => { open.value = value } }),
            !open.value && h(UIButton, { label: 'Show again', variant: 'outline', onClick: () => { open.value = true } }),
        ])
    },
})
const meta = {
    title: 'Overlay/Notification',
    component: Message,
    args: { title: 'Deployment complete', description: 'Revision 42 is live in Frankfurt.', icon: 'check', variant: 'outline', duration: 0, close: true },
    argTypes: {
        color: { control: 'select', options: UI_COLORS },
        variant: { control: 'inline-radio', options: CARD_VARIANTS },
        orientation: { control: 'inline-radio', options: UI_ORIENTATIONS },
        duration: { control: 'number' },
        close: { control: 'boolean' },
        progress: { control: 'boolean' },
    },
    render: args => () => h(Repeatable, args),
} satisfies Meta<typeof Message>

/** Display a transient Alert with optional actions and a countdown. */
export default meta

/** Close the message and show it again. */
export const Default: StoryObj<typeof meta> = {}
/** Keep the message to a single line. */
export const Title: StoryObj<typeof meta> = { args: { description: undefined, icon: undefined } }
/** Explain what changed. */
export const Description: StoryObj<typeof meta> = { args: { icon: undefined } }
/** Pair an icon with a status. */
export const Icon: StoryObj<typeof meta> = { args: { color: 'success', variant: 'soft' } }
/** Identify the author of a comment. */
export const Avatar: StoryObj<typeof meta> = { args: { avatar: { alt: 'Mira Chen' }, title: 'Mira Chen left a comment', description: 'Please review the release notes.', icon: undefined } }
/** Compare semantic colors. */
export const Color: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'mx-auto grid w-full max-w-sm gap-3' }, UI_COLORS.map(color => h(Repeatable, { ...args, key: color, color, title: color, icon: 'bell' }))),
}
/** Compare the surfaces inherited from Alert. */
export const Variant: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'mx-auto grid w-full max-w-sm gap-3' }, CARD_VARIANTS.map(variant => h(Repeatable, { ...args, key: variant, variant, title: variant }))),
}
/** Dismiss automatically without a close control. */
export const Close: StoryObj<typeof meta> = { args: { close: false, duration: 5000 } }
/** Replace the close icon. */
export const CloseIcon: StoryObj<typeof meta> = { args: { closeIcon: 'minus' } }
/** Acknowledge a notification with an action. */
export const Actions: StoryObj<typeof meta> = { render: args => () => h(Repeatable, { ...args, class: 'mx-auto w-full max-w-sm', actions: [{ label: 'Got it', color: 'neutral' }] }) }
/** Hover or focus the close button to pause the timer. */
export const Duration: StoryObj<typeof meta> = { args: { duration: 7000 } }
/** Customize the countdown independently of the message. */
export const Progress: StoryObj<typeof meta> = { args: { duration: 10000, progress: { color: 'success', size: 'md' } } }
/** Place the action beside the text. */
export const Orientation: StoryObj<typeof meta> = { render: Actions.render, args: { orientation: 'horizontal', description: undefined } }
/** Compose rich content with Vue nodes. */
export const WithHTMLContent: StoryObj<typeof meta> = {
    render: args => () => h(Repeatable, { ...args, class: 'mx-auto w-full max-w-sm', description: h('span', ['Revision ', h('strong', '42'), ' is live.']) }),
}
/** Customize shared Alert slots. */
export const Theme: StoryObj<typeof meta> = { args: { theme: { root: 'rounded-3xl', title: 'font-mono' }, variant: 'soft' } }
