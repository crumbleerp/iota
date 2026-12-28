import { h, ref } from 'vue'
import { BUTTON_VARIANTS } from '../../../storybook/const'
import { UI_COLORS, UI_SIZES } from '../../../ui.const'
import { TOGGLE_DEFAULTS } from './Toggle.const'
import Toggle from './Toggle.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const Control = Toggle<UI.Icon.Name>
const meta = {
    title: 'Form/Toggle',
    component: Control,
    args: { ...TOGGLE_DEFAULTS, color: 'neutral', size: 'md', icon: 'bold', 'aria-label': 'Bold' },
    argTypes: {
        variant: { control: 'select', options: BUTTON_VARIANTS },
        activeVariant: { control: 'select', options: BUTTON_VARIANTS },
        color: { control: 'select', options: UI_COLORS },
        activeColor: { control: 'select', options: UI_COLORS },
        size: { control: 'inline-radio', options: UI_SIZES },
    },
} satisfies Meta<typeof Control>

/** A button with a persistent pressed state. */
export default meta

/** Toggle bold with a click, Space or Enter. */
export const Default: StoryObj<typeof meta> = {}
/** Start pressed without a model. */
export const DefaultValue: StoryObj<typeof meta> = { args: { defaultValue: true } }
/** Switch between the two states of the same animated icon. */
export const ActiveIcon: StoryObj<typeof meta> = {
    args: { icon: { name: 'bookmark', state: 'unsaved' }, activeIcon: { name: 'bookmark', state: 'saved' }, 'aria-label': 'Bookmark', tooltip: 'Bookmark' },
}
/** Use a model to update the visible caption. */
export const Controlled: StoryObj<typeof meta> = {
    render: args => {
        const pressed = ref<boolean>(true)
        return () => h(Control, { ...args, icon: 'bell', 'aria-label': 'Notifications', label: pressed.value ? 'Subscribed' : 'Subscribe', modelValue: pressed.value, 'onUpdate:modelValue': value => { pressed.value = value } })
    },
}
/** Compare pressed colors. */
export const Color: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'flex flex-wrap justify-center gap-2' }, UI_COLORS.map(color => h(Control, { ...args, key: color, activeColor: color, defaultValue: true, 'aria-label': color }))),
}
/** Try each pressed surface against a quiet resting state. */
export const Variant: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'flex flex-wrap justify-center gap-2' }, BUTTON_VARIANTS.map(variant => h(Control, { ...args, key: variant, activeVariant: variant, defaultValue: true, label: variant, 'aria-label': variant }))),
}
/** Disabled controls keep their last state. */
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true, defaultValue: true } }
/** Style the pressed state through the Button class API. */
export const PressedState: StoryObj<typeof meta> = { args: { label: 'Bold', activeClass: 'font-bold', activeVariant: 'solid', defaultValue: true } }
/** Apply Button theme slots to both states. */
export const Theme: StoryObj<typeof meta> = { args: { label: 'Bold', defaultValue: true, theme: { base: 'rounded-full', label: 'font-mono' } } }

/** Combine a status chip, count, shortcut and tooltip on the toggle. */
export const Accessories: StoryObj<typeof meta> = {
    args: {
        'aria-label': 'Inbox', label: 'Inbox', icon: { name: 'bell', state: 'muted' },
        activeIcon: { name: 'bell', state: 'enabled' }, chip: { color: 'error' },
        badge: 3, kbds: ['meta', 'i'], tooltip: 'Inbox notifications',
    },
}

/** Use a portrait or an avatar group in the leading position. */
export const Avatars: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'flex flex-wrap justify-center gap-3' }, [
        h(Control, { ...args, icon: undefined, 'aria-label': 'Mira', label: 'Mira', avatar: { alt: 'Mira Chen', color: 'info' }, tooltip: 'Mira Chen' }),
        h(Control, { ...args, icon: undefined, 'aria-label': 'Team', label: 'Team', avatar: [{ alt: 'Alex Kim', color: 'success' }, { alt: 'Sam Lee', color: 'warning' }], badge: 2, tooltip: 'Team members' }),
    ]),
}
