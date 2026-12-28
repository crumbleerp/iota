# Tree

Use a tree for a hierarchy of items. Give each node a unique `value` when labels repeat. The selection contains the original items and expansion stores their keys.

```vue
<script setup lang="ts">
const files = [
    { value: 'pages', label: 'Pages', children: [{ value: 'home', label: 'Home' }] },
    { value: 'about', label: 'About' },
]
const expanded = ref<string[]>(['pages'])
</script>

<template>
    <UITree v-model:expanded="expanded" :items="files" aria-label="Pages" />
</template>
```

## Selection

Bind `v-model` to one item or an array with `multiple`. Set `selection-behavior="replace"` to keep the selected item when clicked again. Click a row or press Enter or Space to select it. Double-click a folder to expand or collapse it without changing the selection. The chevron toggles expansion without changing the selection.

```vue
<UITree v-model="selected" :items="files" multiple checkbox propagate-select bubble-select />
```

## Navigation

Up and Down move through visible rows. Right opens a folder or enters it. Left closes a folder or returns to its parent. Home and End jump to the first and last visible nodes. Type a name to find a row.

## Reordering

Use nested mode and bind the file list so moves persist. Set `drag.move` or `drag.into` on a node to override the tree defaults.

```vue
<UITree v-model:items="files" :drag="{ move: true, into: true }" />
```

## Accessories via props

```vue
<UITree :items="[{ label: 'Inbox', icon: 'bell', chip: { color: 'error' }, kbds: ['meta', 'i'], tooltip: 'All messages' }]" />
```
