import { h } from 'vue'
import { createPlaceholder } from '../../../storybook/utils/placeholder'
import { UI_COLORS } from '../../../ui.const'
import Dialog from '../../overlay/dialog/Dialog.vue'
import Drawer from '../../overlay/drawer/Drawer.vue'
import Button from '../button/Button.vue'
import Icon from '../icon/Icon.vue'
import { CARD_VARIANTS } from './Card.const'
import Card from './Card.vue'
import type { CardActions } from './Card.types'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const methods = {
    renderDetails() {
        return h('dl', { class: 'grid gap-3' }, [
            ['Region', 'Frankfurt'],
            ['Branch', 'main'],
            ['Commit', '7a4e23b'],
        ].map(([label, value]) => h('div', { class: 'flex flex-wrap justify-between gap-2' }, [
            h('dt', { class: 'opacity-70' }, label),
            h('dd', { class: 'font-mono' }, value),
        ])))
    },
    renderStatus() {
        return h('div', { class: 'flex w-full items-center gap-2 text-sm' }, [
            h(Icon, { name: 'globe', size: 18 }),
            'Production',
            h('span', { class: 'ms-auto font-mono text-xs' }, 'rev-042'),
        ])
    },
}

const meta = {
    title: 'Element/Card',
    component: Card,
    args: {
        color: 'neutral',
        title: 'Catalog',
        description: 'Product catalog service',
        variant: 'outline',
        as: { root: 'article', title: 'h2' },
    },
    argTypes: {
        color: { control: 'select', options: UI_COLORS },
        variant: { control: 'inline-radio', options: CARD_VARIANTS },
        title: { control: 'text' },
        description: { control: 'text' },
        as: { control: 'object' },
        theme: { control: 'object' },
    },
    render: args => () => h(Card, { ...args, class: 'w-80 max-w-full sm:w-96' }, {
        default: methods.renderDetails,
        footer: methods.renderStatus,
    }),
} satisfies Meta<typeof Card>

/** Explore the card surface and typography in either theme. */
export default meta

/** Show a deployment summary with a semantic heading. */
export const Default: StoryObj<typeof meta> = {}

/** Compare the title, description and actions slots with a full header replacement. */
export const Slots: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid w-80 max-w-full gap-5 sm:w-xl sm:grid-cols-2 md:w-2xl' }, [
        h(Card, args, {
            title: () => createPlaceholder('#title', 'h-12'),
            description: () => createPlaceholder('#description', 'h-12'),
            actions: () => createPlaceholder('#actions', 'h-12 w-24'),
            default: () => createPlaceholder('#default', 'h-32'),
            footer: () => createPlaceholder('#footer', 'h-16'),
        }),
        h(Card, args, {
            header: () => h('div', { class: 'pb-1' }, createPlaceholder('#header', 'h-24')),
            default: () => createPlaceholder('#default', 'h-32'),
            footer: () => createPlaceholder('#footer', 'h-16'),
        }),
    ]),
}

/** Omit the description and footer without leaving empty sections. */
export const Title: StoryObj<typeof meta> = {
    args: { description: undefined },
    render: args => () => h(Card, { ...args, class: 'w-80 max-w-full sm:w-96' }, methods.renderDetails),
}

/** Wrap a long description within the same header. */
export const Description: StoryObj<typeof meta> = {
    args: { description: 'Serves product details and availability to the storefront across all regions.' },
}

/** Compare all four surfaces with identical content. */
export const Variant: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid max-w-full gap-5 sm:grid-cols-2 sm:w-xl md:w-2xl' },
        CARD_VARIANTS.map(variant => h('div', { class: 'grid min-w-0 gap-2' }, [
            h('span', { class: 'font-mono text-xs' }, variant),
            h(Card, { ...args, variant }, { default: methods.renderDetails, footer: methods.renderStatus }),
        ]))),
}

/** Compare the same card in both overlay hosts. */
export const Overlays: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'flex flex-wrap gap-3' }, [
        h(Dialog, { title: args.title, description: args.description }, {
            default: () => h(Button, { label: 'Open dialog' }),
            body: methods.renderDetails,
            footer: methods.renderStatus,
        }),
        h(Drawer, { title: args.title, description: args.description }, {
            default: () => h(Button, { label: 'Open drawer', variant: 'outline' }),
            body: methods.renderDetails,
            footer: methods.renderStatus,
        }),
    ]),
}

/** Adjust section padding through the public theme prop. */
export const Theme: StoryObj<typeof meta> = {
    args: { theme: { root: 'rounded-lg', header: 'p-3 sm:px-4', body: 'p-3 sm:p-4', footer: 'p-3 sm:px-4' } },
}

/** Compare semantic colors across all four surfaces. */
export const Colors: StoryObj<typeof meta> = {
    parameters: { layout: 'fullscreen' },
    render: args => () => h('div', { class: 'mx-auto grid max-w-6xl gap-3 p-4 sm:p-6' },
        UI_COLORS.map(color => h('div', { class: 'grid grid-cols-2 gap-3 lg:grid-cols-4' },
            CARD_VARIANTS.map(variant => h(Card, {
                ...args, color, variant, title: color, description: variant,
                theme: { header: 'capitalize p-4 sm:p-4' },
            }))))),
}

/** Supply header actions with the same props as Button. */
export const Actions: StoryObj<CardActions> = {
    args: { actions: [
        { label: 'Button', icon: 'settings', to: '/docs/components/button/', tooltip: 'Button documentation' },
    ] },
}

/** Share a custom separator between the header, body and footer. */
export const Separator: StoryObj<typeof meta> = {
    args: { separator: { type: 'dashed', color: 'neutral' } },
}
