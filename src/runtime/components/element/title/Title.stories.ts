import { h } from 'vue'
import { UI_ORIENTATIONS } from '../../../ui.const'
import Card from '../card/Card.vue'
import { TITLE_SIZES } from './Title.const'
import Title from './Title.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const meta = {
    title: 'Element/Title',
    component: Title,
    args: { as: 'h2', title: 'Environments', description: 'Choose where to deploy this revision.', size: 'md' },
    argTypes: {
        orientation: { control: 'inline-radio', options: UI_ORIENTATIONS },
        compact: { control: 'boolean' },
        size: { control: 'inline-radio', options: TITLE_SIZES },
        as: { control: 'select', options: ['h2', 'h3', 'h4', 'span'] },
    },
} satisfies Meta<typeof Title>

/** Explore shared heading and description typography. */
export default meta

/** Pair a heading with its supporting text. */
export const Default: StoryObj<typeof meta> = {}

/** Compare the same title and description on surfaces with different foreground colors. */
export const Context: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-3' }, (['outline', 'soft', 'solid'] as const).map(variant =>
        h(Card, { variant, color: 'neutral' }, { default: () => h(Title, args) }),
    )),
}

/** Change the visual hierarchy without changing the heading rank. */
export const Sizes: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'grid gap-6' }, TITLE_SIZES.map(size => h(Title, { ...args, size }))),
}

/** Move the description beside or below the title using the orientation control. */
export const Orientation: StoryObj<typeof meta> = {
    args: { orientation: 'horizontal', title: 'Mira Chen', description: 'Product designer' },
}

/** Fit two lines of text beside a small portrait. */
export const Compact: StoryObj<typeof meta> = { args: { compact: true, size: 'sm', title: 'Alex Morgan', description: 'Designer' } }

/** Omit the description without reserving space for it. */
export const TitleOnly: StoryObj<typeof meta> = { args: { description: undefined } }

/** Show secondary text on its own without a leading gap. */
export const DescriptionOnly: StoryObj<typeof meta> = { args: { title: undefined } }

/** Use inline elements in a form label. */
export const Inline: StoryObj<typeof meta> = { args: { inline: true, as: 'span', size: 'inherit', title: 'Project name', description: undefined } }

/** Use slots to emphasize a revision in the description. */
export const Slots: StoryObj<typeof meta> = {
    render: args => () => h(Title, args, {
        title: () => 'Deployment',
        description: () => ['Ready to deploy ', h('code', 'rev-042'), '.'],
    }),
}

/** Override only the description style. */
export const Theme: StoryObj<typeof meta> = { args: { theme: { description: 'font-mono text-xs' } } }
