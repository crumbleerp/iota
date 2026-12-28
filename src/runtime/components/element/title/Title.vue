<script setup lang="ts">
    import recipe from './Title.theme'
    import type { Component, VNode } from 'vue'

    const props = withDefaults(defineProps<{
        title?: string
        description?: string
        as?: string | Component
        inline?: boolean
        compact?: boolean
        orientation?: keyof typeof recipe.variants.orientation
        size?: keyof typeof recipe.variants.size
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
    }>(), { as: 'span' })
    const slots = defineSlots<{
        title?: () => VNode[]
        description?: () => VNode[]
    }>()

    const styles = computed<ReturnType<typeof recipe>>(() => recipe({
        size: props.size,
        compact: props.compact,
        orientation: props.orientation,
        paired: !!props.title || !!slots.title,
    }))
</script>

<template>
    <component
        :is="inline ? 'span' : 'div'"
        v-if="title || description || $slots.title || $slots.description"
        :class="styles.root({ class: theme?.root })"
    >
        <component :is="as" v-if="title || $slots.title" data-slot="title" :class="styles.title({ class: theme?.title })">
            <slot name="title">{{ title }}</slot>
        </component>
        <span v-if="description || $slots.description" data-slot="description" :class="styles.description({ class: theme?.description })">
            <slot name="description">{{ description }}</slot>
        </span>
    </component>
</template>
