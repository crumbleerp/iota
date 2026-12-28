# ContextMenu

The default slot supplies the trigger element. ContextMenu adds no wrapper and preserves the element’s cursor and layout. Right-click inside it or focus it and press `Shift + F10` or the context menu key. Escape returns focus to the area.

## Usage

```vue
<UIContextMenu :items="[
    { label: 'Open', icon: 'folder', to: '/projects' },
    { label: 'More', children: [{ label: 'Activity', to: '/activity' }] },
]">
    <div class="rounded-xl bg-elevated p-6">Projects</div>
</UIContextMenu>
```

## Placement

Each instance owns the commands for its default slot. Use a single element for the zone. Dropdown supplies the rows, shortcuts and named slots. Popover positions the panel and its nested menus within the viewport.

## Controlled visibility

```vue
<script setup lang="ts">
const open = ref<boolean>(false)
</script>

<template>
    <UIContextMenu v-model:open="open" :items="[{ label: 'Settings', to: '/settings' }]">
        <div>{{ open ? 'Actions open' : 'Right-click for actions' }}</div>
    </UIContextMenu>
</template>
```

Set `disabled` to preserve the browser's native context menu.
