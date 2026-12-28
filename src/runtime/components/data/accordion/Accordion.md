# Accordion

Group related details into sections. Each heading is a button. A section uses Collapsible for the reveal, so rapid toggles reverse the current motion.

## Open one section

Give every item a stable string value when the list can change order. Without a value the index becomes the key.

```vue
<script setup lang="ts">
const items = [
    { value: 'domains', label: 'Domains', icon: 'globe', content: 'Two addresses are connected.' },
    { value: 'backups', label: 'Backups', icon: 'database', content: 'Daily at 02:00 UTC.' },
]
</script>

<template>
    <UIAccordion :items="items" default-value="domains" :collapsible="false" />
</template>
```

By default you can close the last open section. Set `collapsible` to false with an initial value to keep one section open.

## Compare sections

```vue
<script setup lang="ts">
const open = ref<string[]>(['project', 'domains'])
</script>

<template>
    <UIAccordion v-model="open" type="multiple" :unmount-on-hide="false" :items="[
        {
            label: 'Project files', value: 'project', description: 'dashboard/',
            icon: { name: 'folder', state: 'closed', speed: 2 },
            activeIcon: { name: 'folder', state: 'open', speed: 2 },
            content: 'Builds run when a file in this directory changes.',
        },
        { label: 'Domains', value: 'domains', slot: 'domain' },
    ]">
        <template #domain-body>
            <UIField aria-label="Domain" placeholder="catalog.example.com" />
        </template>
    </UIAccordion>
</template>
```

## API

| Prop | Default | Purpose |
| --- | --- | --- |
| `variant` | `plain` | Use `card` to place each section inside a Card |
| `items` | Empty | Labels, content, icons and optional named slots |
| `type` | `single` | Bind a string for one section or a string array for `multiple` |
| `defaultValue` | Closed | Initial selection for an uncontrolled group |
| `labelKey`, `valueKey` | `label`, `value` | Read fields from your records |
| `heading` | `h3` | Choose the heading rank from h2 through h6 |
| `disabled` | `false` | Lock the group or set disabled on an item |
| `unmountOnHide` | `true` | Set false to retain local form state |
| `trailingIcon` | `chevron-down` | Change the indicator for the group or a single item |
| `theme` | Kit defaults | Adjust root, item, header, trigger, icons, label, content and body |

## Slots and keyboard

Use `#default`, `#leading` or `#trailing` for heading content. Keep interactive controls inside the panel. Use `#body` for padded content or `#content` for the full panel. An item with `slot: 'domain'` accepts `#domain` and `#domain-body`. Slots receive the item, index, open state and resolved styles.

Use Enter or Space to toggle a heading. Up and Down wrap between enabled headings. Home and End jump to the first and last enabled headings. Tab follows the normal order through open content.

## Reorder items

Enable `drag.move` to drag items directly. Bind the order through `v-model:items`. Give each item a unique, stable value so selection follows it.

```vue
<script setup lang="ts">
const items = ref([
    { value: 'catalog', label: 'Catalog' },
    { value: 'dashboard', label: 'Dashboard' },
])
</script>

<template>
    <UIAccordion v-model:items="items" :drag="{ move: true }" />
</template>
```

Drag the heading with a mouse or touch. A click still activates it. Press Escape to cancel a drag. With the heading focused, use Alt and the arrow keys along the list axis to move one place. Disabled rows, labels and separators stop movement. Set `drag.move` on an individual record to override the list default. Listen to `@drag` for lifecycle events.

## Identities and shortcuts

Set `avatar` to one avatar or an array for a group. Use `kbds` for keyboard hints. The application owns the shortcuts.

```vue
<UIAccordion :items="[
  { label: 'Mira', avatar: { alt: 'Mira Chen' }, kbds: ['meta', '1'] },
  { label: 'Team', avatar: [{ alt: 'Sam Lee' }, { alt: 'Alex Kim' }] }
]" />
```

## Selection

Use unique string values throughout the tree. The checked array stays separate from the expanded sections. Set checkbox on individual items to override the parent.

```vue
<UIAccordion v-model:checked="selected" checkbox :items="items" />
```

## Accessories via props

```vue
<UIAccordion :items="[{ label: 'Inbox', icon: 'bell', chip: { color: 'error' }, kbds: ['meta', 'i'], tooltip: 'All messages' }]" />
```
