import { h, ref } from 'vue'
import { Draft } from '../../../storybook/utils/draft'
import Button from '../../element/button/Button.vue'
import Field from '../../form/field/Field.vue'
import { MENU_PEOPLE } from '../../navigation/menu/Menu.const'
import Markdown from '../markdown/Markdown.vue'
import { ACCORDION_ITEMS } from './Accordion.const'
import Accordion from './Accordion.vue'
import type { Accordion as Disclosure } from './Accordion.types'
import type { ModelModifiers } from '@nuxt/ui'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const meta = {
    title: 'Data/Accordion',
    component: Accordion,
    args: { items: ACCORDION_ITEMS, variant: 'plain', type: 'single', collapsible: true, unmountOnHide: true, disabled: false },
    argTypes: { variant: { control: 'inline-radio', options: ['plain', 'card'] }, type: { control: 'inline-radio', options: ['single', 'multiple'] } },
    decorators: [story => ({ components: { Story: story() }, template: '<div class="w-full max-w-lg"><Story /></div>' })],
} satisfies Meta<typeof Accordion>

/** Review project settings one section at a time. */
export default meta

/** Open a section, switch to another or press the same heading to close it. */
export const Default: StoryObj<typeof meta> = {}

/** Put each section on a separate Card surface. */
export const Card: StoryObj<typeof meta> = { args: { variant: 'card', defaultValue: 'project' } }

/** Show a short description below each title and animate the folder as it opens. */
export const Items: StoryObj<typeof meta> = {
    args: { items: ACCORDION_ITEMS.map((item, index) => ({ ...item, description: ['dashboard/', 'Two addresses', 'Daily at 02:00 UTC'][index] })) },
}

/** Keep several sections open to compare settings. */
export const Multiple: StoryObj<typeof meta> = { args: { type: 'multiple', defaultValue: ['project', 'domains'] } }

/** Keep one section open even when the active heading is pressed again. */
export const Collapsible: StoryObj<typeof meta> = { args: { collapsible: false, defaultValue: 'project' } }

/** Type a note and reopen the section. Toggle unmountOnHide to compare draft retention. */
export const Unmount: StoryObj<typeof meta> = {
    args: { defaultValue: 'project', unmountOnHide: false },
    render: args => () => h(Accordion, args, {
        body: ({ item }: { item: Disclosure.Item }) => h(Draft, { 'aria-label': item.label, placeholder: 'Add a note' }),
    }),
}

/** Move with the arrow keys to skip Domains or disable the entire group in Controls. */
export const Disabled: StoryObj<typeof meta> = { args: { items: ACCORDION_ITEMS.map(item => ({ ...item, disabled: item.value === 'domains' })) } }

/** Replace the disclosure icon for the group and override it on the last item. */
export const TrailingIcon: StoryObj<typeof meta> = {
    args: { trailingIcon: 'arrow-down', items: ACCORDION_ITEMS.map(item => item.value === 'backups' ? { ...item, trailingIcon: 'chevron-down' } : item) },
}

/** Use a service identifier and display name from an external record. */
export const Keys: StoryObj<typeof meta> = {
    args: { valueKey: 'id', labelKey: 'name', defaultValue: 'domains', items: ACCORDION_ITEMS.map(item => ({ id: item.value, name: item.label, content: item.content })) },
}

/** Change the open section from an external control or use the headings directly. */
export const Controlled: StoryObj<typeof meta> = {
    render: args => ({
        setup() {
            const model = ref<string | string[] | undefined>('domains')
            return () => h('div', { class: 'grid gap-4' }, [
                h(Button, { label: 'Show backups', size: 'sm', variant: 'outline', class: 'justify-self-start', onClick: () => { model.value = 'backups' } }),
                h(Accordion, { ...args, modelValue: model.value, 'onUpdate:modelValue': value => { model.value = value } }),
            ])
        },
    }),
}

/** Drag a heading or use Alt and the arrow keys. The open section follows its value. */
export const DragAndDrop: StoryObj<typeof meta> = {
    args: { defaultValue: 'project', drag: { move: true } },
}

/** Replace the body while keeping the default padding and typography. */
export const BodySlot: StoryObj<typeof meta> = {
    args: { defaultValue: 'domains' },
    render: args => () => h(Accordion, args, { body: ({ item }: { item: Disclosure.Item }) => h('p', [h('strong', item.label), ' — ', item.content]) }),
}

/** Replace the full content area with a raised surface. */
export const ContentSlot: StoryObj<typeof meta> = {
    args: { defaultValue: 'backups' },
    render: args => () => h(Accordion, args, { content: ({ item }: { item: Disclosure.Item }) => h('p', { class: 'rounded-lg bg-elevated p-4 text-sm' }, item.content) }),
}

/** Provide an editable field in just the Domains section. */
export const CustomSlot: StoryObj<typeof meta> = {
    args: { defaultValue: 'domains', items: ACCORDION_ITEMS.map(item => item.value === 'domains' ? { ...item, slot: 'domain' } : item) },
    render: args => () => h(Accordion, args, {
        'domain-body': () => h(Field<UI.Icon.Name, string, ModelModifiers>, { 'aria-label': 'Domain', defaultValue: 'catalog.example.com', icon: 'globe' }),
    }),
}

/** Use the kit Markdown renderer for rich text and inline code. */
export const MarkdownContent: StoryObj<typeof meta> = {
    args: { defaultValue: 'project' },
    render: args => () => h(Accordion, args, {
        body: ({ item }: { item: Disclosure.Item }) => h(Markdown, { value: `**${ item.label }**\n\n${ item.content }\n\nConfiguration key \`${ item.value }\`` }),
    }),
}

/** Keep the headings compact and raise only the expanded content. */
export const Theme: StoryObj<typeof meta> = {
    args: {
        defaultValue: 'project',
        theme: {
            trigger: 'min-h-9 py-1.5 text-sm',
            leadingIcon: 'text-violet-700 dark:text-aster',
            content: 'rounded-xl',
            body: 'my-1 rounded-xl bg-elevated p-4 text-default',
        },
    },
}

/** Compare an individual and a team with their keyboard hints. */
export const Accessories: StoryObj<typeof meta> = {
    args: { items: MENU_PEOPLE.map(({ label, value, avatar, badge, kbds, chip, tooltip }) => ({ label, value, avatar, badge, kbds, chip, tooltip, content: `Activity for ${label}` })) },
}

/** Select rows independently of navigation and expansion. */
export const Checkbox: StoryObj<typeof meta> = {
    args: { checkbox: true },
}
