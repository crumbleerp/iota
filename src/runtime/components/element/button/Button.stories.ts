import { h, ref } from 'vue'
import { BUTTON_VARIANTS } from '../../../storybook/const'
import { UI_COLORS, UI_SIZES } from '../../../ui.const'
import theme from '../../../ui.theme'
import Tooltip from '../../overlay/tooltip/Tooltip.vue'
import UIIcon from '../icon/Icon.vue'
import Button from './Button.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const meta = {
    title: 'Element/Button',
    component: Button,
    args: { label: 'Deploy', ...theme.defaultVariants, variant: 'solid' },
    argTypes: {
        loading: { control: 'inline-radio', options: [false, true, 'auto'] },
        theme: { control: 'object' },
        variant: { control: 'inline-radio', options: BUTTON_VARIANTS },
        activeVariant: { control: 'select', options: BUTTON_VARIANTS },
        activeColor: { control: 'select', options: UI_COLORS },
        size: { control: 'inline-radio', options: UI_SIZES },
        color: { control: 'inline-radio', options: UI_COLORS },
    },
} satisfies Meta<typeof Button>

/** Preview the shared Iota action surface. */
export default meta

/** Activate with a pointer, Space or Enter to see the pending transition. */
export const Default: StoryObj<typeof meta> = {
    args: { loading: 'auto', onClick: () => new Promise<void>(resolve => setTimeout(resolve, 1350)) },
}

/** Override individual slots while keeping the selected color and size. */
export const Overrides: StoryObj<typeof meta> = {
    args: {
        color: 'primary',
        theme: { base: 'rounded-full', label: 'font-semibold', ripple: 'bg-mist' },
    },
}

/** Compare the semantic fills and their matching ripples. */
export const Colors: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'flex flex-wrap justify-center gap-3 p-4' },
        UI_COLORS.map(color =>
            h(Button, { ...args, color, label: color, class: 'capitalize' }))),
}

/** Click each button to change its color or pressed state. Click again mid-transition to reverse it. */
export const ColorTransition: StoryObj<typeof meta> = {
    args: { color: 'primary', activeColor: 'success', activeVariant: 'soft' },
    render: args => {
        const state = ref<{ color?: boolean, outline?: boolean, active?: boolean }>({})
        return () => h('div', { class: 'flex flex-wrap items-center justify-center gap-3' }, [
            h(Button, {
                ...args, label: 'Solid', icon: 'palette', variant: 'solid',
                color: state.value.color ? args.activeColor : args.color,
                'aria-pressed': !!state.value.color, onClick: () => { state.value.color = !state.value.color || undefined },
            }),
            h(Button, {
                ...args, label: 'Outline', icon: 'contrast', variant: 'outline',
                color: state.value.outline ? args.activeColor : args.color,
                'aria-pressed': !!state.value.outline, onClick: () => { state.value.outline = !state.value.outline || undefined },
            }),
            h(Button, {
                ...args, label: 'Bookmark', icon: 'bookmark', variant: 'ghost', color: 'neutral',
                active: !!state.value.active, 'aria-pressed': !!state.value.active,
                onClick: () => { state.value.active = !state.value.active || undefined },
            }),
        ])
    },
}

/** Inspect matching fills on both surfaces at the same size. */
export const Themes: StoryObj<typeof meta> = {
    globals: { theme: 'light' },
    parameters: { layout: 'fullscreen', controls: { exclude: ['canvasTheme', 'Theme', 'label', 'color', 'href', 'type'] } },
    render: args => () => h('div', { class: 'grid story-fill sm:grid-cols-2' },
        ['light', 'dark'].map(theme => h('section', {
            class: [theme, 'flex flex-col items-center justify-center gap-5 bg-default p-6 text-default'],
        }, [
            h('h2', { class: 'font-mono text-sm' }, theme === 'light' ? 'Light / Linen' : 'Dark / Soot'),
            ...UI_COLORS.map(color => h(Button, { ...args, color, label: color, class: 'w-40 capitalize' })),
        ]))),
}

/** Check icon alignment and loading width with both slots occupied. */
export const Slots: StoryObj<typeof meta> = {
    render: args => () => h(Button, args, {
        leading: () => h(UIIcon<'layers-front-back'>, { name: 'layers-front-back', state: 'back', size: 18 }),
        trailing: () => h(UIIcon<'arrow-right'>, { name: 'arrow-right', size: 18 }),
    }),
}

/** Play the current pose without changing the selected state. */
export const Icons: StoryObj<typeof meta> = {
    args: { icon: { name: 'layers-front-back', state: 'back', slot: 'leading', size: 20 }, label: 'Layers' },
    argTypes: { icon: { control: 'object' } },
}

/** Preserve the order of multiple icons on each side. */
export const MultipleIcons: StoryObj<typeof meta> = {
    args: {
        label: 'Layers',
        icon: [
            'arrow-left',
            { name: 'layers-front-back', state: 'front' },
            { name: 'layers-front-back', state: 'back', slot: 'trailing' },
            { name: 'arrow-right', slot: 'trailing' },
        ],
    },
    argTypes: { icon: { control: 'object' } },
}

/** Activate an icon-only action by pointer or keyboard. */
export const Refresh: StoryObj<typeof meta> = {
    args: { icon: 'refresh', label: undefined },
    render: args => () => h(Button, { ...args, 'aria-label': 'Refresh' }),
}

/** Keep the pending state visible for inspection. */
export const Loading: StoryObj<typeof meta> = { args: { loading: true } }

/** Explain why the action is unavailable on the surrounding element. */
export const Disabled: StoryObj<typeof meta> = {
    args: { disabled: true },
    render: args => () => h(Tooltip, { text: 'Select a revision first.' }, () =>
        h('span', { tabindex: 0, class: 'inline-flex', 'aria-label': 'Select a revision first.' }, [
            h(Button, { ...args, class: 'pointer-events-none' }),
        ])),
}

/** Render a native link with the same interaction feedback. */
export const Link: StoryObj<typeof meta> = { args: { href: '#storybook-root', label: 'Back to top' } }

/** Compare every combination in the selected theme. */
export const Matrix: StoryObj<typeof meta> = {
    parameters: { layout: 'fullscreen' },
    render: args => () => h('div', { class: 'mx-auto grid story-fill max-w-6xl content-center gap-6 p-5 sm:p-10' },
        UI_COLORS.map(color => h('section', { class: 'grid grid-cols-2 items-center gap-3 sm:grid-cols-3 lg:grid-cols-7' }, [
            h('h2', { class: 'col-span-full font-mono text-sm capitalize lg:col-span-1' }, color),
            ...BUTTON_VARIANTS.map(variant => h(Button, { ...args, color, variant, label: variant, class: 'capitalize' })),
        ]))),
}

/** Inspect each height with a label and an icon-only action. */
export const Sizes: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-4' },
        UI_SIZES.map(size =>
            h('div', { class: 'flex items-center gap-3' }, [
                h(Button, { ...args, size, label: size.toUpperCase(), trailingIcon: 'arrow-right' }),
                h(Button, { ...args, size, label: undefined, icon: 'refresh', 'aria-label': 'Refresh' }),
            ]))),
}

/** Inspect the active surface, pending transition and disabled state together. */
export const States: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-4 p-5 sm:grid-cols-2' }, [
        h(Button, { ...args, label: 'Default', block: true }),
        h(Button, { ...args, label: 'Active', active: true, activeColor: 'primary', activeVariant: 'soft', 'aria-pressed': true }),
        h(Button, { ...args, label: 'Loading', loading: true, loadingIcon: 'refresh' }),
        h(Button, { ...args, label: 'Disabled', disabled: true }),
    ]),
}

/** Show an account avatar before the button label. */
export const Avatar: StoryObj<typeof meta> = {
    args: { avatar: { alt: 'Sam Lee', color: 'primary' }, label: 'Account', trailingIcon: 'chevron-down', variant: 'outline' },
}

/** Compare current and inactive navigation links. */
export const ActiveLink: StoryObj<typeof meta> = {
    render: args => () => h('nav', { class: 'flex gap-2', 'aria-label': 'Project' }, [
        h(Button, { ...args, href: '#overview', label: 'Overview', active: true, activeColor: 'primary', activeVariant: 'soft', 'aria-current': 'page' }),
        h(Button, { ...args, href: '#revisions', label: 'Revisions', active: false, variant: 'ghost' }),
    ]),
}

/** Open the component reference in a new tab. */
export const ExternalLink: StoryObj<typeof meta> = {
    args: { label: 'Nuxt UI docs', href: 'https://ui.nuxt.com/docs/components/button', external: true, target: '_blank', rel: 'noopener noreferrer', trailingIcon: 'arrow-right' },
}

/** Stretch to the container and customize the root with a class. */
export const Block: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-3 sm:w-96' }, [
        h(Button, { ...args, block: true, label: 'Deploy project' }),
        h(Button, { ...args, block: true, variant: 'outline', class: 'rounded-full', label: 'Preview changes' }),
    ]),
}

/** Compare the default spinner to a custom loading icon. */
export const LoadingIcon: StoryObj<typeof meta> = {
    args: { loading: true },
    render: args => () => h('div', { class: 'flex flex-wrap gap-3' }, [
        h(Button, { ...args, label: 'Save' }),
        h(Button, { ...args, loadingIcon: 'refresh', label: 'Sync' }),
    ]),
}

/** Select a project independently from its main action. */
export const Checkbox: StoryObj<typeof meta> = {
    args: { label: 'Project files', checkbox: true, icon: 'folder', variant: 'soft', color: 'primary' },
}

/** Show accessories supplied entirely through props. */
export const Accessories: StoryObj<typeof meta> = {
    args: { label: 'Inbox', icon: 'bell', badge: 3, chip: { color: 'error' }, kbds: ['meta', 'i'], tooltip: 'View messages' },
}
