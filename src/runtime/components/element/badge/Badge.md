# Badge

Use a short label for a category, count or status. Pair color with words or a meaningful icon. A numeric zero stays visible.

```vue
<UIBadge color="success" variant="soft" icon="check">Ready</UIBadge>
<UIBadge :label="0" color="neutral" />
<UIBadge label="Mira Chen" :avatar="{ alt: 'Mira Chen' }" variant="outline" />
```

## Appearance

Choose `solid`, `outline`, `soft` or `subtle`. Sizes run from `xs` to `xl`. Use `square` for a compact symbol. A single icon without a label is square by default.

```vue
<UIBadge label="Syncing" :icon="{ name: 'refresh', state: 'refreshing' }" color="info" />
<UIBadge label="Catalog" leading-icon="folder" trailing-icon="check" />
<UIBadge label="Live" :chip="{ color: 'success', animated: true }" />
<UIBadge label="rev-042" :theme="{ base: 'rounded-full', label: 'font-mono' }" />
```

## Pointer motion

Move the pointer across a badge to pull its ripple tint from the entry point. The surface contracts toward the exit point while the content stays still. Touch and reduced motion skip this effect.

## Inside controls

Pass a number, text or badge options. A control uses a small soft badge by default. Keyboard shortcuts follow the badge.

```vue
<UIButton label="Inbox" icon="bell" :badge="3" :kbds="['meta', 'i']" />
<UIField placeholder="Search" badge="Beta" />
<UIBreadcrumbs :items="[{ label: 'Releases', badge: { label: 'Live', color: 'success' } }]" />
```

## Icon actions

Give the icon a label and an action to render a focusable button. Use `embedded` inside another interactive control to avoid nested buttons.

```vue
<UIBadge
    label="Catalog"
    variant="soft"
    :trailing-icon="{ name: 'x', label: 'Remove Catalog', onClick: removeCatalog }"
/>
```
