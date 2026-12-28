# Skeleton

Reserve the space of one missing element while its data loads. Match the shape to the final content so nearby controls stay in place.

## Usage

```vue
<UISkeleton class="h-5 w-40" aria-label="Loading project name" />
```

## Inline value

Choose a span inside a sentence. Give it a width, height and inline layout so the surrounding text stays on the same baseline.

```vue
<p>
    Revision
    <UISkeleton as="span" class="inline-block h-4 w-10 align-middle" aria-label="Loading revision" />
</p>
```

## Implementation notes

- Set the radius with a class such as `rounded-full` for a circular image.
- Group related shapes inside `UISkeletonGroup` to share a single ripple and loading announcement.
- Replace the placeholder with content, an empty state or a retry action when the request settles.
