# Menu

Present links and nested destinations in a navigation landmark. Supply a flat list for one section or an array of lists for separate groups. Give branches stable `value` keys if you control their expansion.

## Usage

```vue
<UIMenu
    aria-label="Workspace"
    :items="[
        { label: 'Overview', icon: 'layers', to: '/overview' },
        { label: 'Activity', icon: 'activity', to: '/activity' },
        { label: 'Settings', icon: 'settings', to: '/settings' },
    ]"
/>
```

## Inline branches

Use a vertical menu for an inline hierarchy. A branch with `activeIcon` can change its pose while open. Double-click a group to expand or collapse it without changing the selection. Click the row to select the group and the chevron to expand or collapse it. Right and Left open and close the focused branch in left-to-right layouts.

```vue
<UIMenu
    orientation="vertical"
    type="single"
    default-value="projects"
    aria-label="Projects"
    :items="[{
        label: 'Projects',
        value: 'projects',
        icon: { name: 'folder', speed: 2 },
        activeIcon: { name: 'folder', state: 'open', speed: 2 },
        children: [
            { label: 'Catalog', to: '/projects/catalog' },
            { label: 'Dashboard', to: '/projects/dashboard' },
        ],
    }]"
/>
```

## Implementation notes

- Bind `v-model` to the open key in single mode or an array of open keys in vertical multiple mode. Bind `v-model:selected` to the selected key for local navigation. Give every row a unique `value` or label. Links and custom `onSelect` handlers can drive `active` directly.
- Use `collapsed` with `tooltip` and `popover` for a narrow rail. `popover` sets shared panel options and `item.popover` overrides them for a branch.
- Use `#item-label` for custom text or `#item-content` for a custom branch. `slot` on an item replaces the `item` prefix.
- Arrow keys move through items. Escape dismisses an open floating branch.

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
    <UIMenu v-model:items="items" :drag="{ move: true }" orientation="vertical" />
</template>
```

Drag the heading with a mouse. On touchscreens, hold a vertical item for 180 ms before dragging. Swipe immediately to scroll. Horizontal tabs can be dragged sideways without waiting. A click still activates it. Press Escape to cancel a drag. With the heading focused, use Alt and the arrow keys along the list axis to move one place. Disabled rows, labels and separators stop movement. Set `drag.move` on an individual record to override the list default. Listen to `@drag` for lifecycle events.

## Nested drops

When a branch hides an active item, its nearest visible parent uses the soft variant in its own color or the menu color. Expanding it reveals the selected item without changing its selection.

The component's `drag.move` applies to the top level. Each item can override it. A stationary item can still accept children with `drag.into`. Drop on a receiving heading to insert the first child, including in a closed branch. The branch opens on drop. The outer 20% of a heading and the gaps between rows place the item before or after a branch. The middle 60% accepts children. To return a child to the top level, drag it to the edge of a top-level heading.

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

## Identities and shortcuts

Set `avatar` to one avatar or an array for a group. Use `kbds` for keyboard hints. The application owns the shortcuts.

```vue
<UIMenu :items="[
  { label: 'Mira', avatar: { alt: 'Mira Chen' }, kbds: ['meta', '1'] },
  { label: 'Team', avatar: [{ alt: 'Sam Lee' }, { alt: 'Alex Kim' }] }
]" />
```

## Selection

Use unique string values throughout the tree. The checked array stays separate from the expanded sections. Set checkbox on individual items to override the parent.

```vue
<UIMenu v-model:checked="selected" checkbox :items="items" />
```

## Accessories via props

```vue
<UIMenu :items="[{ label: 'Inbox', icon: 'bell', chip: { color: 'error' }, kbds: ['meta', 'i'], tooltip: 'All messages' }]" />
```

## Programmatic collapse

Bind `collapsed` on the vertical menu to animate the icon rail independently of Sidebar. The selected destination and open branches survive the transition.

```vue
<script setup lang="ts">
const collapsed = ref(false)
</script>

<template>
    <div class="w-64">
        <UIButton
            :icon="{ name: 'panel-left', state: collapsed ? 'narrow' : 'wide' }"
            :aria-expanded="!collapsed" aria-label="Toggle menu" variant="ghost"
            @click="collapsed = !collapsed"
        />
        <UIMenu orientation="vertical" :items="items" :collapsed="collapsed" tooltip popover />
    </div>
</template>
```
