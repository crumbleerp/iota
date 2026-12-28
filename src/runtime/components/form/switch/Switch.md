# Switch

Use a switch when a change takes effect immediately. Give the setting a stable label. Press Space while focused to toggle it.

```vue
<script setup lang="ts">
const alerts = ref(false)
</script>

<template>
  <UISwitch v-model="alerts" label="Deployment alerts"
    description="Notify me when a release goes live."
    checked-icon="check" unchecked-icon="x" />
</template>
```

## State and feedback

Use default-value for uncontrolled settings. Bind loading while saving to prevent repeated changes. The thumb shows the shared loader. Set loading-icon to use a different glyph.

```vue
<UISwitch default-value label="Daily backups" :loading="saving" loading-icon="refresh" />
```

## Form values

Match the model to true-value and false-value for non-boolean settings. FieldForm connects the switch to validation and error feedback.

```vue
<UIFieldForm name="recovery">
  <UISwitch v-model="data.recovery" required label="Enable recovery"
    true-value="enabled" false-value="disabled" />
</UIFieldForm>
```

Use the label and description slots for rich text. Supply an aria-label for a switch without visible text. Customize the root, container, base, thumb, icon, wrapper, label and description through theme.
