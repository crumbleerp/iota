# CheckboxGroup

Bind an array of values. Use strings or objects with a stable value and label.

```vue
<script setup lang="ts">
const channels = ref<string[]>(['Email'])
</script>

<template>
  <UICheckboxGroup v-model="channels" legend="Channels"
    :items="['Email', 'Push', 'Inbox']" :max="2" />
</template>
```

## Objects

Use value-key, label-key and description-key to read your own fields. The model contains the selected values. Set default-value for an uncontrolled group.

```vue
<UICheckboxGroup variant="table" indicator="end" name="channels"
  :items="[{ id: 'email', title: 'Email' }, { id: 'push', title: 'Push' }]"
  value-key="id" label-key="title" :default-value="['push']" />
```

Choose list, card or table. Use horizontal orientation for a short set of options. The legend, label and description slots support custom content.
