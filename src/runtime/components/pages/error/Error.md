# Error

Display a full-page error with a status code, a public message and a way back. The recovery button calls `clearError` and redirects to `/` by default.

```vue
<UIError
    :error="{ statusCode: 404, statusMessage: 'Page not found', message: 'Check the address or return to the dashboard.' }"
    icon="search"
    :clear="{ label: 'Back to dashboard', icon: 'arrow-left' }"
/>
```

## Within app/error.vue

Choose localized copy from the status code. Keep server diagnostics out of the rendered page.

```vue
<script setup lang="ts">
    import type { NuxtError } from '#app'

    const props = defineProps<{ error: NuxtError }>()
    const status = computed<number>(() => props.error.statusCode ?? props.error.status ?? 500)
</script>

<template>
    <UIError
        :error="{
            statusCode: status,
            statusMessage: status === 404 ? 'Page not found' : 'Unable to open this page',
            message: 'Check the address or return to the home page.',
        }"
        :clear="{ label: 'Back home', icon: 'arrow-left' }"
    />
</template>
```

## Recovery

Use `redirect` for a different destination or `:clear="false"` to hide the button. The links slot receives the same recovery function.

```vue
<UIError :error="error" redirect="/projects">
    <template #links="{ clear }">
        <UIButton label="View projects" icon="folder" loading="auto" @click="clear" />
    </template>
</UIError>
```

## Content

The component also accepts `status` and `statusText`. A message identical to the heading appears once. Use the leading, statusCode, statusMessage, message and links slots to replace individual parts.
