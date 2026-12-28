# Avatar

Pass a single image URL or use `:src="{ light: lightThemeUrl, dark: darkThemeUrl }"` to follow the active theme.

Use `UIAvatar` for an image, a short name or a fallback icon. The default size is `md` (32 px). Sizes run from `3xs` to `3xl`.

```vue
<UIAvatar :src="profile.photo" :alt="profile.name" loading="lazy" />
<UIAvatar alt="Sam Lee" color="primary" />
<UIAvatar icon="user" />
<UIAvatar text="+1" />
```

## Fallback

When the image fails or has no source, the default slot takes priority over the icon, then text, then initials. Changing the source retries the image. Pass `as` with an `img` entry to choose a native image when Nuxt Image is enabled.

## Presence

Pass Chip options to position a status indicator. Include the status in an accessible label when it carries meaning.

```vue
<UIAvatar alt="Sam Lee" tooltip="Sam Lee, online" aria-label="Sam Lee, online"
  :chip="{ color: 'success', animated: true }" />
<UIAvatar alt="Sam Lee" :tooltip="{ location: 'top', arrow: true }" />
```

## Controls

```vue
<UIButton label="Account" :avatar="{ alt: 'Sam Lee', color: 'primary' }" />
<UIField placeholder="Message" :avatar="{ alt: 'Sam Lee' }" />
<UIAvatar alt="Sam Lee" :theme="{ root: 'rounded-lg' }" />
```
