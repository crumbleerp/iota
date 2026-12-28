<script setup lang="ts">
    import NuxtContainer from '@nuxt/ui/components/Container.vue'
    import type { ContainerProps, ContainerSlots } from '@nuxt/ui'

    defineProps<{
        as?: ContainerProps['as']
        theme?: ContainerProps['ui']
    }>()
    defineSlots<ContainerSlots>()
</script>

<template>
    <NuxtContainer :as="as" :ui="theme">
        <slot />
    </NuxtContainer>
</template>
