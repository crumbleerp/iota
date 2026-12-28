<script setup lang="ts">
    defineProps<{ side: 'prefix' | 'suffix', text?: string }>()
</script>

<template>
    <span v-if="text" :data-slot="side" class="shrink-0 whitespace-nowrap text-muted select-none">{{ text }}</span>
</template>
