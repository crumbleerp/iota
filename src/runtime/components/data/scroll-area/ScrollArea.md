# ScrollArea

Set a height for vertical scrolling or a width for a horizontal strip. Enable `shadow` to fade the edges where more content is available.

```vue
<UIScrollArea class="h-72" aria-label="Activity" shadow>
    <UIMenu orientation="vertical" :items="items" />
</UIScrollArea>
```

## Virtual lists

Pass the full array as `items`. The default slot receives the item, its index and the virtual row when virtualization is enabled. Set `overscan` to keep a few nearby rows mounted.

```vue
<UIScrollArea
    class="h-72"
    :items="revisions"
    :virtualize="{ estimateSize: 56, overscan: 4, skipMeasurement: true }"
>
    <template #default="{ item }">
        <div class="flex h-14 items-center">{{ item.title }}</div>
    </template>
</UIScrollArea>
```

Only skip measurement when every row has the estimated size. For variable heights, leave measurement enabled. Use `gap` on the virtualizer so it accounts for spacing. For a reordered list, supply `getItemKey: index => revisions[index].id`.

## Horizontal and masonry

```vue
<UIScrollArea orientation="horizontal" class="h-56 w-full" :items="items" :virtualize="{ estimateSize: 224, gap: 12 }">
    <template #default="{ item }"><UICard class="w-56" :title="item.title" /></template>
</UIScrollArea>

<UIScrollArea class="h-96" :items="items" :virtualize="{ lanes: columns, gap: 12, estimateSize: 140 }">
    <template #default="{ item }"><UICard :title="item.title" :description="item.description" /></template>
</UIScrollArea>
```

## External scrolling

Use the same scroll container for a heading and the list. Set `scrollMargin` to the distance from the start of the container to the list.

```vue
<div ref="container" class="h-80 overflow-y-auto">
    <h2 class="h-12">Deployments</h2>
    <UIScrollArea :items="items" :virtualize="{ getScrollElement: () => container, scrollMargin: 48 }">
        <template #default="{ item }">{{ item.title }}</template>
    </UIScrollArea>
</div>
```

## Programmatic navigation

Use a template ref to access `viewport` or call `area.virtualizer?.scrollToIndex(index)`. The `scroll` event emits a boolean when scrolling starts and stops.
