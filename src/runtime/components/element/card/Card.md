# Card

Group details about one subject. Put the subject in the title, context in the description and supporting information in the default slot.

## Usage

```vue
<UICard title="Catalog" description="Production" :as="{ root: 'article', title: 'h2' }">
    Revision 42 is serving traffic in Frankfurt.
    <template #footer>
        <UIButton to="/projects/catalog" label="View project" variant="outline" />
    </template>
</UICard>
```

## Status surface

Keep the status in text so it is clear in either theme. The title and description share the typography of `UITitle`.

```vue
<UICard color="success" variant="soft" title="Deployment complete">
    <template #description>All three checks passed.</template>
</UICard>
```

## Implementation notes

- The default surface uses `color="neutral"` and `variant="outline"`.
- `#header` replaces both the title and description. Use `#title` or `#description` to change only one.
- `UIDialog` and `UIDrawer` already supply a card. Use their body and footer slots to avoid nesting surfaces.

## Header actions

```vue
<UICard title="Catalog" :actions="[{ label: 'Settings', icon: 'settings', to: '/settings', tooltip: 'Project settings' }]" />
```

## Separators

Adjacent sections share one decorative `UISeparator`. The soft variant hides it by default. Pass `true` to show it, `false` to hide it or an object to configure both lines.

```vue
<UICard title="Catalog" :separator="{ type: 'dashed', color: 'neutral' }">
    Revision 42
    <template #footer>Production</template>
</UICard>
```
