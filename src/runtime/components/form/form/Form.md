# Form

Bind a single object to the form. Each named form control reads its value from the object and writes edits back. Dotted names create nested objects. An explicit control model takes precedence. Clearing a text field writes `undefined` by default, so the key is omitted from JSON.

```vue
<script setup lang="ts">
const project = ref({ name: '', region: 'Paris' })
</script>

<template>
    <UIForm v-model="project">
        <UIField name="name" aria-label="Project" />
        <UISelect name="region" aria-label="Region" :items="['Paris', 'London']" />
        <UIDate name="release.date" aria-label="Release date" />
        <UITime name="release.time" aria-label="Release time" />
        <UITextarea name="notes" aria-label="Notes" />
        <UISwitch name="notify" label="Notify team" />
    </UIForm>
</template>
```

Use the Nuxt UI form props for validation and submit handling. Wrap the control in UIFieldForm with the matching name to show validation errors.
