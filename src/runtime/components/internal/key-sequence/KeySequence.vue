<script setup lang="ts">
    import UIKbd from '../../element/kbd/Kbd.vue'
    import type { Kbd } from '../../element/kbd/Kbd.types'

    defineProps<{ keys: (string | Kbd.Props)[] }>()
</script>

<template>
    <UIKbd v-for="(key, index) in keys" :key="index" size="sm" v-bind="typeof key === 'string' ? { value: key } : key" />
</template>
