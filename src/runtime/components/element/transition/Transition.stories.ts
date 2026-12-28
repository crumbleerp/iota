import { h, ref } from 'vue'
import Button from '../button/Button.vue'
import Card from '../card/Card.vue'
import UITransition from './Transition.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const meta = {
    title: 'Element/Transition',
    component: UITransition,
    args: { variant: 'blur', group: false, appear: false },
    argTypes: { variant: { control: 'inline-radio', options: ['blur', 'bubble'] } },
    render: args => ({
        setup() {
            const items = ref(args.group ? [1, 2, 3] : [1])
            let next = 4
            const methods = {
                toggle() {
                    items.value = items.value.length ? [] : [1]
                },
                add() {
                    items.value.splice(1, 0, next++)
                },
                remove(id: number) {
                    items.value = items.value.filter(item => item !== id)
                },
                reverse() {
                    items.value.reverse()
                },
            }
            return () => h('div', { class: 'flex min-h-80 w-80 max-w-full flex-col gap-3 self-start' }, [
                h('div', { class: 'flex gap-2' }, args.group ? [
                    h(Button, { label: 'Insert', icon: 'plus', onClick: methods.add }),
                    h(Button, { label: 'Reverse', variant: 'soft', onClick: methods.reverse }),
                ] : [h(Button, { label: items.value.length ? 'Hide' : 'Show', onClick: methods.toggle })]),
                h(UITransition, { ...args, ...(args.group && { tag: 'div', class: 'relative flex flex-col gap-2' }) }, {
                    default: () => items.value.map(id => h(Card, {
                        key: id, variant: 'subtle', title: `Revision ${ id}`, description: 'Production · Frankfurt',
                    }, args.group ? {
                        actions: () => h(Button, { icon: 'x', size: 'xs', variant: 'ghost', 'aria-label': `Remove revision ${ id}`, onClick: () => methods.remove(id) }),
                    } : {})),
                }),
            ])
        },
    }),
} satisfies Meta<typeof UITransition>

/** Enter, leave and reorder content with shared motion presets. */
export default meta

/** Fade one card through the shared blur. */
export const Blur: StoryObj<typeof meta> = {}

/** Expand a surface from a circle and shrink it back on dismissal. */
export const Bubble: StoryObj<typeof meta> = { args: { variant: 'bubble', appear: true } }

/** Insert, reverse and remove keyed rows while their neighbours settle. */
export const BlurGroup: StoryObj<typeof meta> = { args: { group: true } }

/** Expand and collapse individual cards while the list makes room for them. */
export const BubbleGroup: StoryObj<typeof meta> = { args: { group: true, variant: 'bubble' } }
