# User

Use `UIUser` for a person, team or workspace. Pass a name alone for a plain caption. An empty avatar object generates initials from the name.

```vue
<UIUser name="Mira Chen" />
<UIUser name="Mira Chen" description="Product designer" :avatar="{}" />
```

## Presence and roles

The avatar owns its presence indicator. Pair the color with a readable status. A badge accepts text, a number or badge props.

```vue
<UIUser
    name="Mira Chen"
    description="Available"
    :avatar="{ color: 'neutral' }"
    :chip="{ color: 'success', position: 'bottom-right', animated: true }"
    :badge="{ label: 'Owner', variant: 'soft' }"
    tooltip="mira@example.com"
/>
```

## Teams and orientation

An array uses the shared avatar group. Use vertical orientation for a centered profile.

```vue
<UIUser
    name="Design team"
    orientation="vertical"
    size="xl"
    :avatar="[{ alt: 'Mira Chen' }, { alt: 'Sam Lee' }]"
/>
```

## Links and actions

Pass `to` for navigation or attach a click handler for a button. Interactive profiles accept the same `variant` and `color` as Button and default to `ghost`. A displayed key sequence does not register a shortcut.

```vue
<UIUser name="xlsft" variant="soft" color="neutral" to="https://github.com/xlsft" target="_blank" trailing-icon="arrow-right" />
<UIUser name="Mira Chen" :kbds="['meta', 'K']" @click="openProfile" />
```

## Slots

Replace `avatar`, `name` or `description` independently. The default slot replaces both text lines and preserves the portrait and accessories.

```vue
<UIUser>
    <template #avatar><UIIcon name="user" /></template>
    <template #name>@mira</template>
    <template #description>Design systems</template>
</UIUser>
```
