<script setup lang="ts">
    import UIButton from '../../element/button/Button.vue'
    import type { InputProps } from '@nuxt/ui'

    const props = defineProps<{ class?: string, size?: InputProps['size'], trigger?: boolean, surface?: string }>()
</script>

<template>
    <UIButton
        as="span" shared-indicator color="neutral" variant="ghost" block :size="size" data-slot="surface"
        :theme="{
            base: trigger ? '-my-px rounded-inherit text-start' : ['cursor-text overflow-visible font-normal', surface, props.class].join(' '),
            label: trigger || surface ? 'w-full flex-nowrap justify-start text-start' : 'contents',
        }"
    >
        <template v-if="$slots.leading" #leading><slot name="leading" /></template>
        <slot />
        <template v-if="$slots.trailing" #trailing><slot name="trailing" /></template>
    </UIButton>
</template>
