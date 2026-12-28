<script setup lang="ts">
    import UIDialog from '../dialog/Dialog.vue'
    import recipe from './Preview.theme'
    import type { Slot } from 'vue'

    const props = defineProps<{
        src: string
        alt: string
        thumbnail?: string
        title?: string
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
    }>()
    const open = defineModel<boolean>('open', { default: false })
    defineSlots<{ default?: Slot }>()
    const styles = recipe()
</script>

<template>
    <UIDialog v-model:open="open" fullscreen :title="title || alt || 'Preview'">
        <button type="button" :class="styles.trigger({ class: props.theme?.trigger })">
            <slot>
                <img loading="lazy" :src="thumbnail || src" :alt="alt" :class="styles.image({ class: props.theme?.image })">
            </slot>
        </button>
        <template #body>
            <div :class="styles.viewer({ class: props.theme?.viewer })">
                <img :src="src" :alt="alt" :class="styles.media({ class: props.theme?.media })">
            </div>
        </template>
    </UIDialog>
</template>
