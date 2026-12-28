# Toggle

Use Toggle to turn a setting on or off. The underlying Button handles icons, tooltips, keyboard activation and loading. An icon-only toggle needs a stable accessible label.

```vue
<script setup lang="ts">
const saved = ref(false)
</script>

<template>
    <UIToggle
        v-model="saved"
        aria-label="Bookmark"
        :icon="{ name: 'bookmark', state: 'unsaved' }"
        :active-icon="{ name: 'bookmark', state: 'saved' }"
        active-color="neutral"
        active-variant="soft"
    />
</template>
```

## Initial state

Use `default-value` to start pressed. Space and Enter toggle the focused button. The button exposes `aria-pressed` and `data-state` with values `on` and `off`.

```vue
<UIToggle default-value label="Bold" icon="bold" variant="outline" active-variant="solid" />
```

## Forms

Inside UIForm, pass a name to store the boolean directly in the form model.

```vue
<UIForm v-model="settings">
    <UIToggle name="digest" label="Email digest" icon="mail" />
</UIForm>
```

## Accessories

Use the Button props directly. An avatar array renders AvatarGroup. Shortcuts display key hints and the application handles the shortcut itself.

```vue
<UIToggle
    label="Inbox"
    icon="bell"
    :badge="3"
    :chip="{ color: 'error' }"
    :kbds="['meta', 'i']"
    tooltip="Inbox notifications"
/>
```
