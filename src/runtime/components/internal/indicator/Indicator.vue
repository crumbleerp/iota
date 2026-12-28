<script setup lang="ts">
    const surface = useTemplateRef<HTMLSpanElement>('surface')
    defineExpose({ surface })
</script>

<template>
    <span ref="surface" aria-hidden="true" />
</template>
