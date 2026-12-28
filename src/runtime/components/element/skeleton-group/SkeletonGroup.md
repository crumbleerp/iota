# SkeletonGroup

Use one loading announcement and one ripple across a collection of skeletons. The wave starts on the first placeholder and remains clipped to the visible shapes.

## Usage

```vue
<UISkeletonGroup label="Loading project" class="flex items-center gap-4">
    <UISkeleton class="size-12 shrink-0 rounded-full" />
    <div class="grid flex-1 gap-2">
        <UISkeleton class="h-4 w-3/4" />
        <UISkeleton class="h-3 w-1/2" />
    </div>
</UISkeletonGroup>
```

## Uneven grid

Describe the final layout with ordinary grid classes. The group measures the placeholders again when their dimensions change.

```vue
<UISkeletonGroup label="Loading environments" class="grid grid-cols-3 gap-3">
    <UISkeleton class="col-span-2 h-28" />
    <UISkeleton class="h-28" />
    <UISkeleton class="h-20" />
    <UISkeleton class="col-span-2 h-20" />
</UISkeletonGroup>
```

## Implementation notes

- Use `label` to describe what is loading. Child skeletons are hidden from assistive technology inside the group.
- Nested groups measure their own shapes. Keep independently loaded regions in separate groups.
- `theme.root` controls layout, `theme.layer` the overlay and `theme.ripple` the moving fill.
