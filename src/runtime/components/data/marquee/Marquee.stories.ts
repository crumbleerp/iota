import { h } from 'vue'
import cover from '../../../../../docs/assets/header.png'
import dark from '../../../../../docs/identity/assets/colors/dark.svg'
import light from '../../../../../docs/identity/assets/colors/light.svg'
import { UI_ORIENTATIONS } from '../../../ui.const'
import Card from '../../element/card/Card.vue'
import Container from '../../element/container/Container.vue'
import Icon from '../../element/icon/Icon.vue'
import { MARQUEE_ICONS } from './Marquee.const'
import Marquee from './Marquee.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const methods = {
    renderServices() {
        return MARQUEE_ICONS.map(name =>
            h('span', { class: 'flex items-center gap-2 text-lg font-medium capitalize' }, [
                h(Icon, { name, size: 24 }), name,
            ]))
    },
    renderQuotes(items: string[]) {
        return items.map(quote => h(Card, { as: 'blockquote', class: 'w-64 sm:w-80' }, {
            default: () => h('p', { class: 'text-base' }, quote),
        }))
    },
}

const meta = {
    title: 'Data/Marquee',
    component: Marquee,
    parameters: { layout: 'fullscreen' },
    args: { orientation: 'horizontal', repeat: 4, reverse: false, pauseOnHover: false, overlay: true, paused: false },
    argTypes: {
        orientation: { control: 'inline-radio', options: UI_ORIENTATIONS },
        repeat: { control: { type: 'range', min: 2, max: 8 } },
    },
    render: args => () => h(Container, { class: 'grid story-fill items-center' }, {
        default: () => h(Marquee, { ...args, class: args.orientation === 'vertical' ? 'h-96' : 'py-4' }, methods.renderServices),
    }),
} satisfies Meta<typeof Marquee>

/** Compare track direction, pausing and edge masks in both themes. */
export default meta

/** Scroll the icon set horizontally. */
export const Default: StoryObj<typeof meta> = {}

/** Hold the current position while the pointer is over the track. */
export const PauseOnHover: StoryObj<typeof meta> = { args: { pauseOnHover: true } }

/** Reverse travel without changing item order. */
export const Reverse: StoryObj<typeof meta> = { args: { reverse: true } }

/** Constrain vertical travel to a finite window. */
export const Orientation: StoryObj<typeof meta> = { args: { orientation: 'vertical' } }

/** Increase the number of copies for short tracks. */
export const Repeat: StoryObj<typeof meta> = { args: { repeat: 6 } }

/** Show the full track up to the edges. */
export const Overlay: StoryObj<typeof meta> = { args: { overlay: false } }

/** Show illustrative quotes in opposing rows. */
export const Testimonials: StoryObj<typeof meta> = {
    args: { pauseOnHover: true, overlay: false, theme: { content: 'w-auto' } },
    render: args => () => h(Container, { class: 'grid story-fill content-center gap-4' }, {
        default: () => [
            ['“Every branch gets a preview URL we can share.”', '“I can compare two revisions side by side.”', '“The build log tells me exactly where to look.”'],
            ['“We went back to the last good build in seconds.”', '“I can check production on the way home.”', '“We review the running app before merging.”'],
        ].map((items, index) => h(Marquee, { ...args, reverse: index ? !args.reverse : args.reverse, style: { '--gap': '1rem' } }, {
            default: () => methods.renderQuotes(items),
        })),
    }),
}

/** Run three tilted vertical tracks using the Iota identity boards. */
export const Screenshots: StoryObj<typeof meta> = {
    args: { orientation: 'vertical', overlay: false, pauseOnHover: true, repeat: 2 },
    render: args => () => h('div', { class: 'grid story-viewport place-items-center overflow-hidden' }, [
        h('div', { class: 'grid w-full grid-cols-2 gap-4 -rotate-12 scale-125 md:grid-cols-3' },
            [[light, cover, dark], [cover, dark, light], [dark, light, cover]].map((images, index) =>
                h(Marquee, { ...args, reverse: index === 1 ? args.reverse : !args.reverse, class: index === 2 ? 'hidden h-full md:flex' : 'h-full', style: { '--gap': '1rem', '--duration': '40s' }, theme: { content: 'min-w-0 w-full' } }, {
                    default: () => images.map(src => h('img', { src, alt: '', class: 'w-full rounded-xl' })),
                }))),
    ]),
}
