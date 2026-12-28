# CommandPalette

Search commands, open nested lists and select a destination. Use the palette inline or in the content slot of Dialog, Drawer or Popover.

```vue
<script setup lang="ts">
const page = ref<string>()
const term = ref<string>()
const groups = [{
  id: 'navigation',
  label: 'Navigation',
  items: [
    { label: 'Overview', value: 'home', keywords: ['start'] },
    { label: 'Projects', children: [
      { label: 'Catalog', value: 'catalog' },
      { label: 'Dashboard', value: 'dashboard' }
    ] }
  ]
}]
</script>

<template>
  <UICommandPalette v-model="page" v-model:search-term="term" :groups="groups" value-key="value" />
</template>
```

Use arrows to move, Home or End to jump and Enter to choose. Escape restores the previous search inside a branch. At the root it emits `close`. Selecting a single command also emits `close`. Bind it to the host's open state.

## Multiple selections

Pass a flat list with `items`. With no `value-key`, the model contains the selected objects. Use stable keys for remotely loaded results. Set `ignore-filter` when a server handles the query.

```vue
<UICommandPalette
  v-model="ids"
  :items="revisions"
  value-key="id"
  multiple
  selected-icon="check"
  :virtualize="{ estimateSize: 40 }"
>
  <template #empty>No revisions found.</template>
  <template #footer><UIKbd value="enter" /> Toggle selection</template>
</UICommandPalette>
```
