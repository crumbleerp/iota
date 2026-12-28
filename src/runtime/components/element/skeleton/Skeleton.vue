<script setup lang="ts">
    import NuxtSkeleton from '@nuxt/ui/components/Skeleton.vue'
    import type { SkeletonProps } from '@nuxt/ui'
    import type { VNode } from 'vue'

    defineProps<{
        as?: SkeletonProps['as']
        theme?: SkeletonProps['ui']
    }>()
    defineSlots<{ default?(): VNode[] }>()
</script>

<template>
    <NuxtSkeleton :as="as" :ui="theme" data-skeleton>
        <slot />
    </NuxtSkeleton>
</template>
