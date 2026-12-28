# Breadcrumbs

Show a path from a workspace to the current page. Give each parent a destination with `to` or `href`. The last label identifies the current page and can be plain text.

## Workspace path

```vue
<UIBreadcrumbs
    :items="[
        { label: 'Workspace', icon: 'layers', to: '/' },
        { label: 'Projects', icon: { name: 'folder', state: 'open', speed: 2 }, to: '/projects' },
        { label: 'Catalog', icon: 'globe' },
    ]"
/>
```

Use `label-key` to read a different field. Set `color` for the current page. Links support the same icons and avatars as Button.

## Separators

Supply `separator-icon="arrow-right"` or use the separator slot. The default chevron follows the locale direction.

```vue
<UIBreadcrumbs :items="items">
    <template #separator>/</template>
</UIBreadcrumbs>
```

## Intermediate folders

Use a named slot for a single destination. The slot receives the item, index and active state. Use `#item-leading`, `#item-label` and `#item-trailing` to customize each region across the path.

```vue
<UIBreadcrumbs :items="[{ label: 'Home', to: '/' }, { slot: 'parents' }, { label: 'Settings' }]">
    <template #parents>
        <UIDropdown :items="[{ label: 'Projects', to: '/projects' }, { label: 'Catalog', to: '/catalog' }]">
            <UIButton icon="ellipsis" aria-label="Parent folders" variant="ghost" size="sm" />
        </UIDropdown>
    </template>
</UIBreadcrumbs>
```

## Accessories

Use a single avatar or an array for a team. A chip marks the first leading icon. Supply `avatar.chip` for presence on a portrait. Use `kbds` for visible shortcuts or `tooltip.kbds` to show them on hover and keyboard focus.

```vue
<UIBreadcrumbs
    :items="[
        { label: 'Team', avatar: [{ alt: 'Mira Chen' }, { alt: 'Alex Kim' }], to: '/team' },
        { label: 'Inbox', leadingIcon: 'bell', chip: { color: 'error' }, kbds: ['meta', 'i'], to: '/inbox' },
        { label: 'Release', trailingIcon: 'check', tooltip: { text: 'Published', kbds: ['meta', 'p'] } },
    ]"
/>
```

Set `tooltip: true` to repeat a truncated label, a string for custom text or an object for Tooltip options. An `activeIcon` replaces the normal icon set on the current item.
