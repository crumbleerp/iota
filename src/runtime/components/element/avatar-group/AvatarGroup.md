# AvatarGroup

Stack `UIAvatar` components in the default slot. The first member appears on top. Set a shared size and fallback color on the group. An explicit size or color on a member takes precedence.

```vue
<UIAvatarGroup size="xl" color="neutral" :max="2" aria-label="Reviewers">
  <UIAvatar v-for="person in reviewers" :key="person.id"
    :src="person.photo" :alt="person.name" />
</UIAvatarGroup>
```

## Visible members

With four members and `max="2"`, the group shows the first two and a **+2** counter. Omit the limit or set it to zero to show everyone.

## Loop

Set `loop` to advance one member every three seconds. The default window shows three avatars. Set `max` to change the window size. No counter is shown. Hover or focus a member to pause the rotation.

```vue
<UIAvatarGroup loop :max="2" aria-label="Reviewers">
  <UIAvatar v-for="person in reviewers" :key="person.id" :alt="person.name" />
</UIAvatarGroup>
```

## Names and presence

Set `tooltip` on the group to read each avatar's `alt` or `text`. A member can override it with a string, pass Tooltip options, or disable it with `:tooltip="false"`.

Keep one direct child per member. A tooltip or link counts as one child. Give each interactive member an accessible name and include any status in text.

```vue
<UIAvatarGroup tooltip aria-label="Project team">
  <UIAvatar alt="Sam Lee" tooltip="Sam Lee, online" aria-label="Sam Lee, online"
    :chip="{ color: 'success', animated: true }" />
  <UIAvatar alt="Mira Chen" color="info" />
</UIAvatarGroup>
```

## Theme

Use `theme.root` for the group and `theme.base` for each member, including the counter. A mask on the whole member can clip a chip. Apply the mask to the image instead when showing presence.
