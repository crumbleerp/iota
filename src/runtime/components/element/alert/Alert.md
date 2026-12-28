# Alert

Use an alert for a message that needs immediate attention. Use `role="status"` for routine updates that can wait until a screen reader finishes speaking.

```vue
<UIAlert
    title="Connection lost"
    description="Changes are saved locally until you reconnect."
    icon="bell"
    color="warning"
    variant="soft"
/>
```

## Dismissal

Set `close` to show the built-in button. Bind `open` to restore a dismissed alert or hide it from the parent.

```vue
<script setup lang="ts">
const open = ref(true)
</script>

<template>
    <UIAlert v-model:open="open" title="Backup complete" role="status" close close-icon="check" />
    <UIButton v-if="!open" label="Show alert" @click="open = true" />
</template>
```

## Actions

Actions accept Button props. Horizontal actions wrap below the message when space runs out.

```vue
<UIAlert
    title="Review requested"
    :avatar="{ alt: 'Mira Chen' }"
    orientation="horizontal"
    variant="outline"
    :actions="[{ label: 'Review', to: '/reviews', variant: 'solid' }]"
/>
```

## Custom content

Replace the leading accessory, title, description, actions or close button with slots. The close slot receives the dismissal function.

```vue
<UIAlert title="Deployment complete" :theme="{ title: 'font-mono' }">
    <template #description>Revision <strong>42</strong> is live.</template>
    <template #close="{ close }">
        <UIButton label="Dismiss" size="xs" variant="ghost" @click="close" />
    </template>
</UIAlert>
```
