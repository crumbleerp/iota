# Field

Edit one line of text. The native input uses a shared button surface and Nuxt UI form validation. Inside `UIForm`, pass `name` to read and update that key on the form model. Provide a visible label with `UIFieldForm`.

## Usage

```vue
<script setup lang="ts">
    const project = ref<string>()
</script>

<template>
    <UIFieldForm label="Project name" name="project" required>
        <UIField v-model.trim="project" icon="folder" required />
    </UIFieldForm>
</template>
```

## Search and password controls

The owner supplies the search state. The password field includes a visibility control that resets when the field type changes.

```vue
<UIFieldForm label="Project search">
    <UIField type="search" :search="{ state: 'searching', speed: 1.5 }" />
</UIFieldForm>
<UIFieldForm label="Password">
    <UIField type="password" autocomplete="current-password" />
</UIFieldForm>
```

## Implementation notes

- Supported types are `text`, `email`, `password`, `url`, `tel` and `search`.
- Choose `idle`, `searching`, `found`, `empty` or `failed` for `search`. Pass `:search="false"` to remove the built-in magnifier.
- `#leading` and `#trailing` replace the corresponding controls. A custom trailing icon also replaces the password toggle.
- The native editor is available as `inputRef` on a template ref. Use it to restore focus after an action.

## Accessories via props

```vue
<UIField :avatar="[{ alt: 'Mira Chen' }, { alt: 'Alex Kim' }]" :kbds="['meta', 'Enter']"
    :trailing-icon="{ name: 'bell', tooltip: 'Notify team' }" />
```

## Prefix and suffix

`prefix` and `suffix` stay visible outside the value. Neither is submitted with the form.

```vue
<UIField prefix="https://" suffix=".dev" aria-label="Field" />
```
