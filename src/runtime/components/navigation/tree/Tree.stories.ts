import { h, ref, shallowRef } from 'vue'
import { useCycle } from '../../../storybook/utils/cycle'
import { UI_COLORS, UI_SIZES } from '../../../ui.const'
import UIButton from '../../element/button/Button.vue'
import { TREE_ITEMS as items } from './Tree.const'
import Tree from './Tree.vue'
import type { Tree as Hierarchy } from './Tree.types'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const meta = {
    title: 'Navigation/Tree',
    component: Tree,
    args: { items, theme: { root: 'w-72 max-w-full' } },
    argTypes: {
        color: { control: 'select', options: UI_COLORS },
        size: { control: 'select', options: UI_SIZES },
    },
} satisfies Meta<typeof Tree>

/** Explore nested files with pointer and keyboard navigation. */
export default meta

/** Select a file or folder. Click its chevron to expand or collapse without changing the selection. */
export const Items: StoryObj<typeof meta> = { args: { defaultValue: { label: 'index.vue' } } }

/** Follow the selection through three levels every 1.5 seconds, then pause for one interval. */
export const Cycle: StoryObj<typeof meta> = {
    render: args => {
        const selected = useCycle<string>(['app', 'pages', 'index.vue'])
        return () => h(Tree, {
            ...args, modelValue: selected.value ? { label: selected.value } : undefined,
            'onUpdate:modelValue': next => { selected.value = Array.isArray(next) ? undefined : next?.label },
        })
    },
}

/** Select several files and press Space to include a folder. */
export const Multiple: StoryObj<typeof meta> = { args: { multiple: true, defaultValue: items.slice(-2) } }

/** Render the visible rows as one flat list. */
export const Nested: StoryObj<typeof meta> = { args: { nested: false } }

/** Change the selected file color with the toolbar controls. */
export const Color: StoryObj<typeof meta> = { args: { ...Items.args, color: 'success' } }

/** Adjust the row size for a compact file browser. */
export const Size: StoryObj<typeof meta> = { args: { size: 'xs' } }

/** Change the disclosure marker on folders. */
export const TrailingIcon: StoryObj<typeof meta> = { args: { trailingIcon: 'chevrons-up-down' } }

/** Switch between stacked files and a folder search icon. */
export const ExpandedIcon: StoryObj<typeof meta> = { args: { collapsedIcon: 'files', expandedIcon: 'folder-search' } }

/** Inspect a read-only project hierarchy. */
export const Disabled: StoryObj<typeof meta> = { args: { ...Items.args, disabled: true } }

/** Select a file from outside the tree or click a file to update the path. */
export const Selection: StoryObj<typeof meta> = {
    render: args => {
        const file = shallowRef<Hierarchy.Item>()
        return () => h('div', { class: 'grid gap-3' }, [
            h(UIButton, { label: 'Select README.md', onClick: () => { file.value = items.at(-1) } }),
            h(Tree, { ...args, modelValue: file.value, 'onUpdate:modelValue': next => { file.value = Array.isArray(next) ? next[0] : next } }),
            h('output', { class: 'text-sm text-muted' }, file.value?.label ?? 'No file selected'),
        ])
    },
}

/** Expand or collapse all folders without changing the selection. */
export const Expanded: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const state = ref<{ expanded: string[] }>({ expanded: [] })
            return () => h('div', { class: 'grid gap-3' }, [
                h(UIButton, {
                    label: state.value.expanded.length ? 'Collapse all' : 'Expand all',
                    onClick: () => { state.value.expanded = state.value.expanded.length ? [] : ['app', 'components', 'pages', 'public'] },
                }),
                h(Tree, { ...args, expanded: state.value.expanded, 'onUpdate:expanded': value => { state.value.expanded = value ?? [] } }),
            ])
        },
    }),
}

/** Check a folder to select its descendants. Clear a file to update its ancestors. */
export const Checkbox: StoryObj<typeof meta> = { args: { checkbox: true, multiple: true, propagateSelect: true, bubbleSelect: true } }

/** Drag a file into a folder or reorder siblings with Alt and the arrow keys. */
export const DragAndDrop: StoryObj<typeof meta> = {
    args: { drag: { move: true, into: true } },
    render: args => {
        const files = shallowRef<Hierarchy.Item[]>(items)
        return () => h(Tree, { ...args, items: files.value, 'onUpdate:items': next => { files.value = next } })
    },
}

/** Show accessories supplied entirely through props. */
export const Accessories: StoryObj<typeof meta> = {
    args: { items: [{ label: 'Releases', icon: 'folder', badge: 0, chip: true, kbds: ['meta', 'r'], tooltip: 'Published revisions' }] },
}
