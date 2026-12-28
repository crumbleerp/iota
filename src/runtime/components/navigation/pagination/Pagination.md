# Pagination

Bind the current page with `v-model:page`. Pages start at 1. Pass the number of records to `total`.

```vue
<script setup lang="ts">
const page = ref(1)
</script>

<template>
    <UIPagination v-model:page="page" :total="146" :items-per-page="20" />
</template>
```

## Visible pages

Use `default-page` for an initial position. Keep both ends visible with `show-edges`. Set `sibling-count` to choose how many neighbors to show on each side.

```vue
<UIPagination :total="320" :default-page="8" :sibling-count="1" show-edges :show-controls="false" />
```

## Links

Provide a destination for each page to allow opening it in a new tab.

```vue
<UIPagination :total="100" :page="Number($route.query.page || 1)" :to="page => ({ query: { ...$route.query, page } })" />
```

## Appearance

The controls and current page use Button colors, variants and sizes. Replace individual controls through the first, prev, item, ellipsis, next and last slots.

```vue
<UIPagination :total="100" size="sm" variant="ghost" active-color="primary" active-variant="solid">
    <template #next><UIButton label="Next" variant="ghost" size="sm" /></template>
</UIPagination>
```
