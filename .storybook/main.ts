import { resolve } from 'node:path'
import { createChecker } from 'vue-component-meta'
import { createReference } from '../src/runtime/storybook/utils/reference.ts'
import type { StorybookConfig } from '@storybook-vue/nuxt'

/** Load the Iota UI without server integrations. */
export default {
    addons: ['@storybook/addon-a11y'],
    framework: {
        name: '@storybook-vue/nuxt',
        options: {},
    },
    viteFinal(config) {
        let local = false
        let checker: ReturnType<typeof createChecker> | undefined
        config.plugins ??= []
        config.plugins.push({
            name: 'component-reference',
            configResolved(config) {
                local = config.command === 'serve'
            },
            enforce: 'pre',
            load(id) {
                if (!id.endsWith('.stories.ts?reference')) return
                const file = id.replace(/\.stories\.ts\?reference$/, '.vue')
                this.addWatchFile(file)
                checker ??= createChecker(resolve('.nuxt/tsconfig.app.json'), { schema: false })
                return `export default ${ JSON.stringify(createReference(file, checker.getComponentMeta(file), local))}`
            },
            watchChange(file) {
                if (file.includes('/src/runtime/') && /\.(vue|ts)$/.test(file)) checker?.reload()
            },
        })
        config.plugins.push({
            name: 'story-descriptions',
            enforce: 'pre',
            transform(source, id) {
                if (!id.endsWith('.stories.ts')) return
                const notes = source.matchAll(/\/\*\*\s+([^\n]+?)\s+\*\/\s*export const (\w+)/g)
                const parameters = Array.from(notes, ([, text, name]) =>
                    `${name}.parameters = { description: ${JSON.stringify(text)}, ...${name}.parameters }`,
                )
                return [source, ...parameters].join('\n')
            },
        })
        return config
    },
    stories: ['../src/runtime/components/**/*.stories.ts'],
    storySorts: [{
        order: [
            'Element', ['Avatar', 'AvatarGroup', 'Button', 'Card', 'Chip', 'Collapsible', 'Container', 'Icon', 'Kbd', 'Progress', 'ProgressGroup', 'Ripple', 'Skeleton', 'SkeletonGroup', 'Title', 'Transition'],
            'Form', ['Calendar', 'Checkbox', 'CheckboxGroup', 'ColorPicker', 'Date', 'Datetime', 'FieldForm', 'Field', 'FieldGroup', 'ImageEditor', 'Pincode', 'Radio', 'RadioGroup', 'Select', 'Switch', 'Textarea', 'Time', 'Toggle', 'ToggleGroup', 'Upload'],
            'Data', ['Accordion', 'Markdown', 'Marquee', 'ScrollArea', 'User'],
            'Navigation', ['Breadcrumbs', 'CommandPalette', 'Menu', 'Pagination', 'Sidebar', 'Tabs', 'Tree'],
            'Overlay', ['Drawer', 'Dropdown', 'Dialog', 'Popover', 'Tooltip'],
        ],
    }],
} satisfies StorybookConfig
