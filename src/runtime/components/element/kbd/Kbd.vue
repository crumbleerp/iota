<script setup lang="ts">
    import ColorfulRipple from '../../internal/colorful-ripple/ColorfulRipple.vue'
    import { KBD_KEYS, KBD_LABELS, KBD_MODIFIERS } from './Kbd.const'
    import recipe, { KBD_OFFSETS } from './Kbd.theme'
    import type { Kbd } from './Kbd.types'
    import type { VNode } from 'vue'

    const props = withDefaults(defineProps<Kbd.Props>(), { as: 'kbd', value: '', variant: 'outline' })
    defineSlots<{ default?: () => VNode[] }>()

    const ripple = useTemplateRef<InstanceType<typeof ColorfulRipple>>('ripple')
    const caption = useTemplateRef<HTMLSpanElement>('caption')
    const state = ref<{ apple: boolean }>({ apple: false })

    const methods = {
        resolveKey(value: string) {
            const key = value.toLowerCase()
            if (key === 'meta') return state.value.apple ? 'meta' : 'control'
            const name = KBD_KEYS.get(key) ?? key
            return KBD_KEYS.get(name) ?? name
        },
        press(event: KeyboardEvent) {
            if (event.repeat || event.isComposing) return
            const value = props.value || caption.value?.textContent?.trim()
            if (!value) return
            const key = methods.resolveKey(value)
            if (key === event.key.toLowerCase() || event.code.toLowerCase() === `key${key}`) ripple.value?.play()
        },
    }

    const label = computed<string>(() => {
        const key = props.value.toLowerCase()
        if (key === 'meta' || key === 'ctrl' || key === 'alt') {
            return KBD_MODIFIERS[key][state.value.apple ? 'apple' : 'other']
        }
        if (Object.hasOwn(KBD_LABELS, key)) return KBD_LABELS[key] ?? props.value
        return key.length === 1 ? key.toUpperCase() : props.value
    })
    const offset = computed<string>(() => {
        if (label.value === '⌃' && props.size === 'lg') return 'translate-y-1.25'
        return KBD_OFFSETS.get(label.value) ?? 'translate-y-px'
    })

    onMounted(() => {
        state.value.apple = /Macintosh|iPhone|iPad|iPod/.test(navigator.userAgent)
        window.addEventListener('keydown', methods.press, true)
    })
    onBeforeUnmount(() => window.removeEventListener('keydown', methods.press, true))
</script>

<template>
    <component :is="as" :class="recipe({ color, variant, size, class: [theme?.base, props.class] })">
        <ColorfulRipple ref="ripple" :color="color" :variant="variant" :theme="{ ripple: theme?.ripple }" />
        <span v-if="!$slots.default && value.length > 1" class="sr-only">{{ value.toLowerCase() === 'meta' ? (state.apple ? 'Command' : 'Control') : value }}</span>
        <span ref="caption" class="relative" :class="offset" :aria-hidden="!$slots.default && value.length > 1 || undefined">
            <slot>{{ label }}</slot>
        </span>
    </component>
</template>
