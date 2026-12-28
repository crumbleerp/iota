import { h } from 'vue'
import { createPlaceholder } from '../../../storybook/utils/placeholder'
import Card from '../card/Card.vue'
import Title from '../title/Title.vue'
import { CONTAINER_ELEMENTS } from './Container.const'
import Container from './Container.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const meta = {
    title: 'Element/Container',
    component: Container,
    parameters: { layout: 'fullscreen' },
    args: { as: 'div' },
    argTypes: {
        as: { control: 'select', options: CONTAINER_ELEMENTS },
        theme: { control: 'object' },
    },
    render: args => () => h(Container, { ...args, class: 'py-8' }, {
        default: () => createPlaceholder('Content', 'h-32 bg-elevated rounded-xl'),
    }),
} satisfies Meta<typeof Container>

/** Resize the canvas to compare the content edges across breakpoints. */
export default meta

/** Center a single block inside the default page width. */
export const Default: StoryObj<typeof meta> = {}

/** Constrain the width locally without changing the application token. */
export const CustomWidth: StoryObj<typeof meta> = {
    render: args => () => h(Container, { ...args, class: 'py-8', style: { '--ui-container': '42rem' } }, {
        default: () => h(Card, { title: 'Catalog', description: 'Production / Frankfurt' }, {
            default: () => h('p', 'Revision 42 is serving all production traffic.'),
        }),
    }),
}

/** Align a page heading and a responsive grid on the same gutters. */
export const WithCards: StoryObj<typeof meta> = {
    args: { as: 'main' },
    render: args => () => h(Container, { ...args, class: 'py-8' }, {
        default: () => [
            h(Title, { as: 'h2', title: 'Environments', size: 'lg', class: 'mb-5' }),
            h('div', { class: 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3' }, [
                ['Production', 'Frankfurt', 'main'],
                ['Staging', 'Amsterdam', 'staging'],
                ['Preview', 'Paris', 'feat/catalog'],
            ].map(([title, description, branch]) => h(Card, { title, description }, {
                default: () => h('code', { class: 'font-mono' }, branch),
            }))),
        ],
    }),
}

/** Remove inline gutters for content that supplies its own padding. */
export const Theme: StoryObj<typeof meta> = {
    args: { theme: { base: 'px-0 sm:px-0 lg:px-0' } },
}
