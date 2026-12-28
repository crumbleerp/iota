# Checkbox

Use `UICheckbox` for an independent choice. Provide a visible label, or an accessible name for a standalone indicator. Press Space to change the value.

```vue
<script setup lang="ts">
const updates = ref<boolean | 'indeterminate'>(false)
</script>

<template>
  <UICheckbox v-model="updates" label="Deployment notifications"
    description="Send an email when a deployment finishes." />
</template>
```

## State

Use `default-value` for an uncontrolled checkbox. Pass `indeterminate` for partial selection. Use `true-value` and `false-value` to bind custom values. Listen for `update:modelValue` for the value or `change` for the change event.

```vue
<UICheckbox default-value="indeterminate" label="All environments" />
<UICheckbox default-value icon="heart" label="Favorite" />
<UICheckbox v-model="status" true-value="enabled" false-value="disabled" label="Sync" />
```

## Layout

Choose `list` or `card`. Use `indicator="end"` for a trailing checkbox or `hidden` for a selectable card. The label and description slots accept rich content.

```vue
<UICheckbox variant="card" indicator="end" label="Backups" color="success">
  <template #description>Keep the last <strong>seven days</strong>.</template>
</UICheckbox>
```

## Validation

Inside Nuxt Form, use the field name to associate validation errors. A required checkbox must be selected before submission.

```vue
<UIFieldForm name="accepted">
  <UICheckbox v-model="data.accepted" label="I accept the terms" required />
</UIFieldForm>
```
