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
