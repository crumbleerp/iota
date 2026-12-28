import { h, ref } from 'vue'
import UIButton from '../../element/button/Button.vue'
import UICard from '../../element/card/Card.vue'
import UIKbd from '../../element/kbd/Kbd.vue'
import { COMMAND_PALETTE_ITEMS as items, COMMAND_PALETTE_GROUPS as groups } from './CommandPalette.const'
import CommandPalette from './CommandPalette.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const surface = { style: { width: 'min(28rem, 100%)' }, theme: { root: 'overflow-hidden', body: 'p-0 sm:p-0' } }

const meta = {
    title: 'Navigation/CommandPalette',
    component: CommandPalette,
    args: { items, valueKey: 'value' },
    render: args => () => h(UICard, surface, () => h(CommandPalette, args)),
} satisfies Meta<typeof CommandPalette>

/** Find and run commands in a searchable menu. */
export default meta
type Story = StoryObj<typeof meta>

/** Search for home or enter Projects to explore nested commands. */
export const Default: Story = {}

/** Search across sections by name or keyword. Try design. */
export const Groups: Story = { args: { groups } }

/** Select several destinations and toggle each one independently. */
export const Multiple: Story = { args: { multiple: true, selectedIcon: 'check' } }

/** Customize the search prompt. */
export const Placeholder: Story = { args: { placeholder: 'Jump to…' } }

/** Scale the search field and command buttons together. */
export const Size: Story = { args: { size: 'lg' } }

/** Replace the magnifier. */
export const Icon: Story = { args: { icon: 'layers' } }

/** Mark the selected command with a check. */
export const SelectedIcon: Story = { args: { selectedIcon: 'check' } }

/** Show a directional hint for actions. */
export const TrailingIcon: Story = { args: { trailingIcon: 'arrow-right' } }

/** Show progress while fetching results. */
export const Loading: Story = { args: { loading: true, items: [] } }

/** Customize the indicator while retaining previous results. */
export const LoadingIcon: Story = { args: { loading: true, loadingIcon: 'gauge' } }

/** Dismiss the palette using Escape or the close button. */
export const Close: Story = {
    args: { close: true },
    render: args => {
        const open = ref<boolean>(true)
        return () => open.value
            ? h(UICard, surface, () => h(CommandPalette, { ...args, onClose: () => { open.value = false } }))
            : h(UIButton, { label: 'Open commands', onClick: () => { open.value = true } })
    },
}

/** Replace the dismiss icon. */
export const CloseIcon: Story = { ...Close, args: { close: true, closeIcon: 'chevron-left' } }

/** Open Projects and return with Backspace or Escape. */
export const Back: Story = { args: { items: [items[1]!] } }

/** Change the back button inside Projects. */
export const BackIcon: Story = { args: { backIcon: 'chevron-left' } }

/** Render only the visible portion of ten thousand revisions. Try End and Home. */
export const Virtualize: Story = {
    render: args => {
        const revisions = Array.from({ length: 10000 }, (_, index) => ({ label: `Revision ${ index + 1}`, value: String(index) }))
        return () => h(UICard, surface, () => h(CommandPalette, { ...args, items: revisions, virtualize: { estimateSize: 40 } }))
    },
}

/** Supply an empty message and shortcut hints below the results. */
export const Slots: Story = {
    render: args => () => h(UICard, surface, () => h(CommandPalette, args, {
        empty: () => 'Try a project or teammate name.',
        footer: () => [h(UIKbd, { value: 'enter' }), 'Choose', h(UIKbd, { value: 'esc' }), 'Back'],
    })),
    args: { groups },
}
