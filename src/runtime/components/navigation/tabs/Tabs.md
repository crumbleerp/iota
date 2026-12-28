# Tabs

Switch between related panels without leaving the page. Each tab uses a Menu button. Use a stable value to keep the same selection when items move.

## Usage

```vue
<UITabs
    label="Project"
    :items="[
        { label: 'Overview', value: 'overview', icon: 'layers', content: 'Revision 42' },
        { label: 'Activity', value: 'activity', icon: 'activity', content: 'Deployed to Frankfurt' },
    ]"
/>
```

## Empty selection

Set `allow-empty` and clear `v-model` to `undefined` to hide the active panel and its highlight. Leave `default-value` unset. The first enabled tab stays reachable by keyboard.

## Keep a draft

```vue
<script setup lang="ts">
    const panel = ref<string | number>('notes')
</script>

<template>
    <UITabs
        v-model="panel" label="Editor" :unmount-on-hide="false"
        :items="[
            { label: 'Notes', value: 'notes', slot: 'notes' },
            { label: 'Details', value: 'details', content: 'Draft revision' },
        ]"
    >
        <template #notes>
            <UIField aria-label="Notes" placeholder="Add a note" />
        </template>
    </UITabs>
</template>
```

## Implementation notes

- Arrow keys follow orientation. Home and End move to the first and last available tabs.
- Use `activation-mode="manual"` to require Enter or Space before switching.
- The `variant` prop comes from Menu. The default is `soft`. Use `link` for the same opacity-only hover as Menu. The list background is transparent for `link`, `ghost` and `outline`.
- Pass `:content="false"` to manage the panels outside Tabs.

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
    <UITabs v-model:items="items" :drag="{ move: true }" />
</template>
```

Drag the heading with a mouse or touch. A click still activates it. Press Escape to cancel a drag. With the heading focused, use Alt and the arrow keys along the list axis to move one place. Disabled rows, labels and separators stop movement. Set `drag.move` on an individual record to override the list default. Listen to `@drag` for lifecycle events.

## Identities and shortcuts

Set `avatar` to one avatar or an array for a group. Use `kbds` for keyboard hints. The application owns the shortcuts.

```vue
<UITabs :items="[
  { label: 'Mira', avatar: { alt: 'Mira Chen' }, kbds: ['meta', '1'] },
  { label: 'Team', avatar: [{ alt: 'Sam Lee' }, { alt: 'Alex Kim' }] }
]" />
```

## Accessories via props

```vue
<UITabs :items="[{ label: 'Inbox', icon: 'bell', chip: { color: 'error' }, kbds: ['meta', 'i'], tooltip: 'All messages' }]" />
```
