<script setup lang="ts">
    import UICard from '../../element/card/Card.vue'
    import type { CardActions } from '../../element/card/Card.types'
    import type { DrawerProps, ModalProps } from '@nuxt/ui'

    defineProps<CardActions & {
        title?: string
        description?: string
        theme?: ModalProps['ui'] & DrawerProps['ui']
    }>()
</script>

<template>
    <UICard
        embedded
        :actions="$slots.content ? undefined : actions"
        :flush="!!$slots.content"
        :as="{ title: 'h2' }"
        :title="$slots.content ? undefined : title"
        :description="$slots.content ? undefined : description"
        :theme="{ ...theme, root: theme?.container }"
    >
        <template v-if="!$slots.content && $slots.header" #header><slot name="header" /></template>
        <template v-if="!$slots.content && $slots.title" #title><slot name="title" /></template>
        <template v-if="!$slots.content && $slots.description" #description><slot name="description" /></template>
        <template v-if="!$slots.content && $slots.actions" #actions><slot name="actions" /></template>
        <template v-if="$slots.content || $slots.body" #default>
            <slot name="content"><slot name="body" /></slot>
        </template>
        <template v-if="!$slots.content && $slots.footer" #footer><slot name="footer" /></template>
    </UICard>
</template>
