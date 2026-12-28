# ProgressGroup

Use a single track to compare allocations against the same capacity. Use UIProgress for a single task or an unknown total.

## Storage

```vue
<script setup lang="ts">
const items = [
    { label: 'System', value: 24, color: 'neutral', icon: 'settings' },
    { label: 'Documents', value: 12, color: 'warning', icon: 'file' },
    { label: 'Media', value: 42, color: 'success', icon: 'image' },
]
</script>

<template>
    <UIProgressGroup :items="items" :max="128" status />
</template>
```

Each value is clamped between zero and the capacity. The default capacity is 100. When demand exceeds capacity the track scales the segments proportionally. The total stops at 100% and the legend keeps each share of the original capacity.

## Slots

```vue
<UIProgressGroup :items="items" :max="128" :theme="{ status: 'w-full justify-between' }">
    <template #status="{ percent }">
        <span>Storage used</span>
        <span>{{ percent }}%</span>
    </template>
    <template #item-trailing="{ item }">
        {{ item.value }} GB
    </template>
</UIProgressGroup>
```

Use `item`, `item-leading`, `item-label` or `item-trailing` for every row. Set `slot: 'media'` on one item to target it with `#media-trailing`. Each row slot receives the item, index and percentage.

## Vertical layout

```vue
<UIProgressGroup class="h-56" orientation="vertical" :items="items" :max="128" />
```

Keep categories in the same order during updates. Leave a category at zero while it is empty so the other segments move smoothly. Include a label for each category or provide a text equivalent alongside an unlabelled track.

## Segment interaction

Enable `highlight` to emphasize the segment under the pointer and its matching legend row. Enable `tooltip` independently to show the label and percentage. Both are off by default. Use Tab to focus a non-empty segment and Escape to dismiss the tooltip.

```vue
<UIProgressGroup
    highlight tooltip
    :items="[
        { label: 'System', value: 24, color: 'neutral', tooltip: '24 GB reserved' },
        { label: 'Documents', value: 12, color: 'warning', tooltip: false },
        { label: 'Media', value: 42, color: 'success' },
    ]"
    :max="128"
/>
```

An item's `tooltip` takes precedence. A string enables a custom message even when the group tooltip is off. Set it to `true` to opt into the default message for just one segment.
