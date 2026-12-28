<script setup lang="ts">
    import { useLocale } from '@nuxt/ui/composables/useLocale'
    import UIButton from '../../element/button/Button.vue'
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
    const { t } = useLocale()
</script>

<template>
    <UIDialog v-model:open="open" fullscreen :close="false" :theme="{ content: 'border-0', body: 'overflow-hidden' }" :title="title || alt || 'Preview'">
        <button type="button" :class="styles.trigger({ class: props.theme?.trigger })">
            <slot>
                <img loading="lazy" :src="thumbnail || src" :alt="alt" :class="styles.image({ class: props.theme?.image })">
            </slot>
        </button>
        <template #content>
            <div :class="styles.viewer({ class: props.theme?.viewer })" @click.self="open = false">
                <img :src="src" :alt="alt" :class="styles.media({ class: props.theme?.media })">
                <UIButton
                    icon="x" color="neutral" size="sm" :aria-label="t('modal.close')"
                    :class="styles.close({ class: props.theme?.close })" @click="open = false"
                />
            </div>
        </template>
    </UIDialog>
</template>
