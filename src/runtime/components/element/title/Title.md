# Title

Pair a heading with supporting context. Choose the semantic level with `as` and set the visual scale with `size` independently.

## Usage

```vue
<UITitle as="h2" size="lg" title="Environments" description="Production and preview deployments" />
```

## Context

The heading inherits the surrounding text color. Its description uses the same color at 70% opacity, so both follow changes to the active surface and theme.

```vue
<UICard color="primary" variant="soft">
    <UITitle title="Dashboard" description="Preview" />
</UICard>
```

## Orientation

Use `horizontal` to align both texts on a baseline and wrap when space runs out. The default is `vertical`. Set `compact` for dense rows.

```vue
<UITitle orientation="horizontal" title="Catalog" description="Production" />
<UITitle compact size="sm" title="Alex Morgan" description="Designer" />
```

## Rich description

Use named slots when a heading or description contains markup. Each supplied slot replaces the corresponding text prop.

```vue
<UITitle as="h3" title="Catalog" size="sm">
    <template #description>
        Deployed from <code>main</code> to Frankfurt
    </template>
</UITitle>
```

## Implementation notes

- The default size is `md`. Use `xs`, `sm`, `md`, `lg` or `inherit`.
- `inline` switches the outer wrapper from a div to a span. The title itself defaults to a span.
- Title and description may appear independently. An empty component renders no wrapper.
