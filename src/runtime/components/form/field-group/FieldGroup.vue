<script setup lang="ts">
    import NuxtFieldGroup from '@nuxt/ui/components/FieldGroup.vue'
    import { useFieldGroup } from '@nuxt/ui/composables/useFieldGroup'
    import recipe from './FieldGroup.theme'
    import type { FieldGroupProps, FieldGroupSlots } from '@nuxt/ui'

    const props = defineProps<{
        label: string
        as?: FieldGroupProps['as']
        size?: FieldGroupProps['size']
        orientation?: keyof typeof recipe.variants.orientation
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
    }>()

    defineSlots<FieldGroupSlots>()
    const parent = useFieldGroup<FieldGroupProps>(props)
</script>

<template>
    <NuxtFieldGroup :as="as" :orientation="orientation" :size="parent.size.value" role="group" :aria-label="label" :class="recipe({ orientation }).base({ class: theme?.base })">
        <slot />
    </NuxtFieldGroup>
</template>
