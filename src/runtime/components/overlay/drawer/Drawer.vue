<script setup lang="ts">
    import NuxtDrawer from '@nuxt/ui/components/Drawer.vue'
    import { useDismissFeedback } from '../../../composables/useDismissFeedback'
    import Panel from '../../internal/panel/Panel.vue'
    import type { CardActions } from '../../element/card/Card.types'
    import type { DrawerProps, DrawerSlots } from '@nuxt/ui'

    const props = defineProps<CardActions & {
        title?: string
        description?: string
        content?: DrawerProps['content']
        theme?: DrawerProps['ui']
    } & /* @vue-ignore */ Omit<DrawerProps, 'ui' | 'content' | 'title' | 'description' | 'close' | 'closeIcon' | 'handle'> & /* @vue-ignore */ {
        'onUpdate:open'?: (open: boolean) => void
    }>()

    const emit = defineEmits<{ 'close:prevent': [] }>()
    defineSlots<Omit<DrawerSlots, 'close'>>()

    const { marker, prevent } = useDismissFeedback(() => emit('close:prevent'))
    let press: PointerEvent | undefined
    const state = ref<{ backdrop?: boolean }>({})
    const methods = {
        resolvePanel() {
            return { ...props.content, ...marker, ...methods.events, 'data-backdrop': state.value.backdrop }
        },
        events: {
            onPointerDownOutside(event: Parameters<NonNullable<NonNullable<DrawerProps['content']>['onPointerDownOutside']>>[0]) {
                props.content?.onPointerDownOutside?.(event)
                state.value.backdrop = !event.defaultPrevented && event.target instanceof Element && event.target.matches('[data-vaul-overlay]') || undefined
            },
            onPointerdownCapture(event: PointerEvent) {
                if (!event.isPrimary || event.button !== 0 || !(event.target instanceof Element)) return
                if (!event.target.closest('[data-vaul-handle]')) return
                press = event
            },
            onPointermoveCapture(event: PointerEvent) {
                if (press?.pointerId !== event.pointerId || !event.buttons || !(event.currentTarget instanceof HTMLElement)) return
                const element = event.currentTarget
                const direction = element.dataset.vaulDrawerDirection
                const vertical = direction === 'top' || direction === 'bottom'
                const delta = vertical ? event.clientY - press.clientY : event.clientX - press.clientX
                const sign = direction === 'top' || direction === 'left' ? 1 : -1
                const distance = Math.max(0, delta * sign)
                const offset = sign * 24 * distance / (distance + 48)
                element.style.setProperty('--drawer-pull', vertical ? `0 ${offset}px` : `${offset}px 0`)
            },
            onPointermove(event: PointerEvent) {
                const element = event.currentTarget
                if (!(element instanceof HTMLElement) || !element.classList.contains('vaul-dragging')) return
                const direction = element.dataset.vaulDrawerDirection
                const vertical = direction === 'top' || direction === 'bottom'
                const transform = new DOMMatrixReadOnly(element.style.transform)
                const distance = vertical ? transform.m42 : transform.m41
                const size = vertical ? element.offsetHeight : element.offsetWidth
                const sign = direction === 'top' || direction === 'left' ? -1 : 1
                element.style.setProperty('--drawer-offset', String(size ? sign * distance / size : 0))
            },
            onLostpointercapture(event: PointerEvent) {
                if (press?.pointerId !== event.pointerId || !(event.currentTarget instanceof HTMLElement)) return
                press = undefined
                event.currentTarget.style.removeProperty('--drawer-pull')
            },
        },
    }
</script>

<template>
    <NuxtDrawer
        :title="title" :description="description" :ui="theme"
        :close="false"
        handle
        :content="methods.resolvePanel()"
        @update:open="$event && (state.backdrop = undefined)"
        @close:prevent="prevent"
        @drag="state.backdrop = undefined"
    >
        <template v-if="$slots.default" #default><slot /></template>
        <template v-if="$slots.title" #title><slot name="title" /></template>
        <template v-if="$slots.description" #description><slot name="description" /></template>
        <template #content>
            <Panel :actions="actions" :title="title" :description="description" :theme="theme">
                <template v-for="(_, name) in $slots" #[name]>
                    <slot :name="name as Exclude<keyof DrawerSlots, 'close'>" />
                </template>
            </Panel>
        </template>
    </NuxtDrawer>
</template>
