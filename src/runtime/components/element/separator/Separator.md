# Separator

Divide sections with a horizontal rule or separate columns inside a container with a defined height. Use `decorative` for purely visual spacing or when the slot contains a control.

```vue
<UISeparator />
<UISeparator orientation="vertical" class="h-12" />
<UISeparator label="Today" position="start" type="dashed" color="neutral" />
```

## Content

Use `start`, `center` or `end` for the position. The default slot replaces the entire content area. The line stays continuous when the separator has no content.

```vue
<UISeparator icon="folder" label="Projects" :badge="3" />
<UISeparator :avatar="{ alt: 'Mira Chen' }" label="Mira Chen" />
<UISeparator decorative>
    <UIButton label="New revision" variant="outline" />
</UISeparator>
```

## Appearance

The five sizes from `xs` to `xl` set line thickness. Choose `solid`, `dashed` or `dotted`. Customize the `border` and `label` slots through `theme`.

```vue
<UISeparator label="rev-042" :theme="{ label: 'font-mono text-xs' }" />
<UICard title="Catalog" :separator="{ color: 'neutral', type: 'dotted' }">
    Revision 42
</UICard>
```
