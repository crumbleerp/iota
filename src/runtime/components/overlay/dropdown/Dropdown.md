# Dropdown

Offer a list of commands or destinations from a compact trigger. `UIDropdown` uses `UIPopover` for placement and `UIMenu` for the rows and keyboard navigation.

## Usage

```vue
<UIDropdown
    location="bottom start"
    :items="[
        { label: 'Project settings', icon: 'settings', to: '/settings' },
        { label: 'Activity', icon: 'activity', to: '/activity' },
    ]"
>
    <UIButton label="Project" trailing-icon="chevron-down" />
</UIDropdown>
```

## Grouped and nested items

Use one array per section and place submenus in `children`. Each nested branch can have its own placement and open delay.

```vue
<UIDropdown
    arrow
    :items="[
        [{ label: 'Overview', to: '/overview' }],
        [{
            label: 'Infrastructure',
            icon: 'database',
            children: [
                { label: 'Backups', to: '/backups' },
                { label: 'Storage', to: '/storage' },
            ],
        }],
    ]"
>
    <UIButton label="Navigate" variant="outline" />
</UIDropdown>
```

## Implementation notes

- Use `v-model:open` for visibility. Set `mode="hover"` with `open-delay` and `close-delay` when a pointer should open the panel.
- For actions, attach `onSelect` to an item. Call `event.preventDefault()` inside the handler to keep the menu open.
- `filter` enables a search field. `filter-fields` chooses the fields to match and `v-model:search-term` exposes the query.
- Use `#item-label` to customize one part of a row. `#panel` replaces the entire menu and receives `close`.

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
    <UIDropdown v-model:items="items" :drag="{ move: true }">
        <UIButton label="Projects" />
    </UIDropdown>
</template>
```

Drag the heading with a mouse or touch. A click still activates it. Press Escape to cancel a drag. With the heading focused, use Alt and the arrow keys along the list axis to move one place. Disabled rows, labels and separators stop movement. Set `drag.move` on an individual record to override the list default. Listen to `@drag` for lifecycle events.

## Nested drops

The component's `drag.move` applies to the top level. Each item can override it. A stationary item can still accept children with `drag.into`. Drop onto the middle half of a heading to append a child. The edges reorder siblings. To return a child to the top level, drag it to the edge of a top-level heading.

```ts
const items = ref([
    { label: 'Activity', value: 'activity', drag: { move: false, into: true }, children: [] },
    { label: 'Settings', value: 'settings', drag: { move: true } },
])
```

Use Alt + Right to nest under the preceding eligible item and Alt + Left to move out after the parent in a vertical list. Explicit `move: true` travels with Settings so it remains draggable after nesting.

## Global events

```ts
const drag = useDrag()
const off = drag.on('drop', ({ source, target, placement, from, to }) => {
    console.log(source.label, placement, target?.label, from, to)
})
```

Subscriptions stop on scope disposal or when you call `off()`. Each gesture emits `start`, zero or more `move` events, then `drop` or `cancel`, and finally `end`. Paths contain group and row pairs before the move. A successful drop updates `v-model:items` once. The local `@drag` event carries the same payload including `phase` and `tree`.
