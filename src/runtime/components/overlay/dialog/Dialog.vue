<script setup lang="ts">
    import NuxtModal from '@nuxt/ui/components/Modal.vue'
    import { useLocale } from '@nuxt/ui/composables/useLocale'
    import { tv } from '@nuxt/ui/utils/tv'
    import { cloneVNode } from 'vue'
    import { resolveIconName } from '../../../composables/useControlIcons'
    import { useDismissFeedback } from '../../../composables/useDismissFeedback'
    import UIButton from '../../element/button/Button.vue'
    import Panel from '../../internal/panel/Panel.vue'
    import { resolveTrigger } from '../../internal/trigger/Trigger.utils'
    import type { CardActions } from '../../element/card/Card.types'
    import type { ModalProps, ModalSlots } from '@nuxt/ui'
    import recipe from '#build/ui/modal'

    const props = withDefaults(defineProps<CardActions & {
        close?: ModalProps['close']
        closeIcon?: string
        title?: string
        description?: string
        content?: ModalProps['content']
        theme?: ModalProps['ui']
    } & /* @vue-ignore */ Omit<ModalProps, 'ui' | 'content' | 'title' | 'description' | 'close' | 'closeIcon'> & /* @vue-ignore */ {
        'onUpdate:open'?: (open: boolean) => void
    }>(), { close: true })

    const emit = defineEmits<{ 'close:prevent': [] }>()
    const slots = defineSlots<ModalSlots>()
    const config = useAppConfig()
    const { t } = useLocale()

    const { marker, prevent } = useDismissFeedback(() => emit('close:prevent'))

    const methods = {
        renderClose(dismiss: () => void) {
            const trigger = resolveTrigger(slots.close?.({ ui: tv({ extend: recipe, ...config.ui.modal })() }))
            if (trigger) return cloneVNode(trigger, { onClick: dismiss })
        },
        resolveIcon() {
            const icon = (typeof props.close === 'object' ? props.close.icon : undefined) ?? props.closeIcon ?? 'x'
            return resolveIconName(String(icon))
        },
    }
</script>

<template>
    <NuxtModal :title="title" :description="description" :ui="theme" :content="{ ...content, ...marker }" @close:prevent="prevent">
        <template v-if="$slots.default" #default="scope">
            <slot v-bind="scope" />
        </template>
        <template v-if="$slots.title" #title><slot name="title" /></template>
        <template v-if="$slots.description" #description><slot name="description" /></template>
        <template #content="scope">
            <Panel :actions="actions" :title="title" :description="description" :theme="theme">
                <template v-if="$slots.title" #title><slot name="title" /></template>
                <template v-if="$slots.description" #description><slot name="description" /></template>
                <template v-if="$slots.header" #header><slot name="header" v-bind="scope" /></template>
                <template v-if="$slots.content" #content><slot name="content" v-bind="scope" /></template>
                <template v-if="$slots.body" #body><slot name="body" v-bind="scope" /></template>
                <template v-if="$slots.footer" #footer><slot name="footer" v-bind="scope" /></template>
                <template v-if="close || $slots.close || $slots.actions" #actions>
                    <slot name="actions" />
                    <component :is="methods.renderClose(scope.close)" v-if="$slots.close" />
                    <UIButton
                        v-else-if="close"
                        color="neutral"
                        variant="ghost"
                        size="xs"
                        :aria-label="t('modal.close')"
                        v-bind="typeof close === 'object' ? close : {}"
                        :icon="methods.resolveIcon()"
                        data-slot="close"
                        :class="theme?.close"
                        @click="scope.close"
                    />
                </template>
            </Panel>
        </template>
    </NuxtModal>
</template>
