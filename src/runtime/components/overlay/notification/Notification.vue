<script setup lang="ts" generic="Name extends UI.Icon.Name = UI.Icon.Name">
    import { computed, isVNode, onMounted, onScopeDispose, ref, watch } from 'vue'
    import global from '../../../ui.theme'
    import UIAlert from '../../element/alert/Alert.vue'
    import UIProgress from '../../element/progress/Progress.vue'
    import Loader from '../../internal/loader/Loader.vue'
    import { NOTIFICATION_DURATION } from './Notification.const'
    import recipe from './Notification.theme'
    import type { Notification } from './Notification.types'
    import type { Alert } from '../../element/alert/Alert.types'

    defineOptions({ inheritAttrs: false })
    const props = withDefaults(defineProps<Notification.Props<Name> & { revision?: number }>(), {
        duration: NOTIFICATION_DURATION, close: true, progress: true, pauseOnInteraction: true,
        variant: 'outline', color: global.defaultVariants.color, chip: undefined, appear: true,
    })
    const open = defineModel<boolean>('open', { default: true })
    const emit = defineEmits<{ 'after:leave': [], pause: [], resume: [] }>()
    defineSlots<Alert.Slots>()

    const state = ref<{ remaining: number, hover?: boolean, focus?: boolean, hidden?: boolean }>({ remaining: props.duration })
    let timer: ReturnType<typeof setTimeout> | undefined
    let deadline = 0
    const methods = {
        stop() {
            clearTimeout(timer)
            timer = undefined
        },
        tick() {
            state.value.remaining = Math.max(0, deadline - performance.now())
            if (!state.value.remaining) {
                open.value = false
                return
            }
            timer = setTimeout(methods.tick, props.progress ? Math.min(100, state.value.remaining) : state.value.remaining)
        },
        start() {
            if (!open.value || paused.value || props.duration <= 0 || !Number.isFinite(props.duration)) return
            deadline = performance.now() + state.value.remaining
            methods.tick()
        },
        reset() {
            methods.stop()
            if (!open.value) return
            state.value.remaining = props.duration
            methods.start()
        },
        visibility() {
            state.value.hidden = document.hidden || undefined
        },
        pause(value: boolean) {
            if (!open.value || props.duration <= 0) return
            if (value) {
                if (timer) state.value.remaining = Math.max(0, deadline - performance.now())
                methods.stop()
                emit('pause')
                return
            }
            methods.start()
            emit('resume')
        },
        action(action: NonNullable<Notification.Props['actions']>[number]) {
            const { closeOnClick, onClick, ...button } = action
            return { ...button, onClick: methods.activate.bind(undefined, onClick, closeOnClick) }
        },
        async activate(onClick: NonNullable<Alert.Props['actions']>[number]['onClick'], close: boolean | undefined, event: MouseEvent) {
            for (const handler of Array.isArray(onClick) ? onClick : [onClick]) await handler?.(event)
            if (close !== false && !event.defaultPrevented) open.value = false
        },
    }
    const paused = computed<boolean>(() => !!state.value.hidden || props.pauseOnInteraction && !!(state.value.hover ?? state.value.focus))
    const actions = computed<Alert.Props['actions']>(() => props.actions?.map(methods.action))

    onMounted(() => {
        methods.visibility()
        document.addEventListener('visibilitychange', methods.visibility)
        methods.start()
        watch(paused, methods.pause)
        watch([open, () => props.duration, () => props.revision], methods.reset)
    })
    onScopeDispose(() => {
        methods.stop()
        if (import.meta.client) document.removeEventListener('visibilitychange', methods.visibility)
    })
</script>

<template>
    <UIAlert
        v-model:open="open" :as="as" :appear="appear" :color="color" :variant="variant" :orientation="orientation"
        :icon="icon" :avatar="avatar" :chip="chip" :close="close" :close-icon="closeIcon" :actions="actions" :theme="theme"
        :role="type === 'foreground' || color === 'error' ? 'alert' : 'status'" aria-atomic="true" v-bind="$attrs"
        :title="typeof title === 'string' ? title : undefined" :description="typeof description === 'string' ? description : undefined"
        @pointerenter="state.hover = true" @pointerleave="state.hover = undefined"
        @focusin="state.focus = true" @focusout="state.focus = undefined"
        @after:leave="emit('after:leave')"
    >
        <template v-if="$slots.leading || loading" #leading="scope">
            <slot name="leading" v-bind="scope"><Loader class="size-5" /></slot>
        </template>
        <template v-if="$slots.title || isVNode(title)" #title><slot name="title"><component :is="title" /></slot></template>
        <template v-if="$slots.description || isVNode(description)" #description><slot name="description"><component :is="description" /></slot></template>
        <template v-if="$slots.actions" #actions><slot name="actions" /></template>
        <template v-if="$slots.close" #close="scope"><slot name="close" v-bind="scope" /></template>
        <template v-if="$slots.footer || (progress && duration > 0 && Number.isFinite(duration))" #footer>
            <slot name="footer">
                <UIProgress
                    aria-hidden="true" size="sm" :color="color" :max="duration" :model-value="state.remaining"
                    :theme="recipe.progress" v-bind="typeof progress === 'object' ? progress : {}"
                />
            </slot>
        </template>
    </UIAlert>
</template>
