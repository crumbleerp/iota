<script setup lang="ts">
    import NuxtProgress from '@nuxt/ui/components/Progress.vue'
    import type { ProgressProps, ProgressSlots } from '@nuxt/ui'

    defineProps<{
        inverted?: boolean
        label?: string
        getValueLabel?: ProgressProps['getValueLabel']
        theme?: ProgressProps['ui']
    } & /* @vue-ignore */ Omit<ProgressProps, 'inverted' | 'ui' | 'getValueLabel'>>()

    defineSlots<ProgressSlots>()
</script>

<template>
    <NuxtProgress
        :inverted="inverted"
        :data-inverted="inverted || undefined"
        :ui="theme"
        :get-value-label="getValueLabel ?? (label ? () => label : undefined)"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope" />
        </template>
    </NuxtProgress>
</template>
