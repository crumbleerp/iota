<script setup lang="ts">
    import UIButton from '../../element/button/Button.vue'
    import type { CardActions } from '../../element/card/Card.types'

    defineProps<CardActions>()
</script>

<template>
    <UIButton
        v-for="(action, index) in actions" :key="index" variant="ghost" size="xs"
        :theme="!action.color && (!action.variant || ['ghost', 'link', 'outline'].includes(action.variant)) ? { base: 'text-inherit dark:text-inherit' } : undefined"
        v-bind="action"
    />
    <slot />
</template>
