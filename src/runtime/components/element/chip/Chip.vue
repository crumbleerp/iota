<script setup lang="ts">
    import NuxtChip from '@nuxt/ui/components/Chip.vue'
    import { useMotion } from '../../../composables/useMotion'
    import global from '../../../ui.theme'
    import { CHIP_DURATION, CHIP_SAMPLES } from './Chip.const'
    import recipe from './Chip.theme'
    import type { ChipProps, ChipSlots } from '@nuxt/ui'

    const props = withDefaults(defineProps<{
        as?: ChipProps['as']
        text?: string | number
        color?: ChipProps['color']
        size?: ChipProps['size']
        position?: ChipProps['position']
        animated?: boolean
        inset?: boolean
        standalone?: boolean
        theme?: ChipProps['ui']
    }>(), { color: global.defaultVariants.color })
    const show = defineModel<boolean>('show', { default: true })
    const slots = defineSlots<ChipSlots>()
    const { reduced } = useMotion()
    const path = useTemplateRef<SVGPathElement>('path')

    const cycle = { frame: 0, previous: 0, phase: 0, intensity: 0 }

    const methods = {
        createContour(phase: number, gain: number) {
            const scale = 50 * (1 + 0.038 * gain * Math.sin(2 * phase))
            const wave = 0.105 * Math.cos(phase)
            let contour = ''
            for (const { angle, x, y } of CHIP_SAMPLES) {
                const displacement = wave * Math.sin(2 * angle - phase)
                    + 0.075 * Math.cos(3 * angle + 2 * phase)
                    + 0.022 * Math.sin(4 * angle - phase)
                const radius = scale * (1 + gain * displacement)
                contour += `${contour ? 'L' : 'M'}${(radius * x).toFixed(2)} ${(radius * y).toFixed(2)}`
            }
            return `${contour}Z`
        },
        advance(now: number) {
            const element = path.value
            if (!element) return
            const elapsed = Math.max(0, Math.min(50, now - cycle.previous))
            cycle.previous = now
            const engaged = element.closest('.ui-chip-motion')?.matches(':hover, :focus-within')
            cycle.intensity += ((engaged ? 1 : 0) - cycle.intensity) * (1 - Math.exp(-elapsed * (engaged ? 0.009 : 0.005)))
            cycle.phase += elapsed * (1 + 1.05 * cycle.intensity) * Math.PI * 2 / CHIP_DURATION
            element.setAttribute('d', methods.createContour(cycle.phase, 1 + 0.5 * cycle.intensity))
            cycle.frame = requestAnimationFrame(methods.advance)
        },
    }

    const motion = computed<boolean>(() => !!props.animated && props.text === undefined && !slots.content)

    watch([path, reduced], ([element, reduce], _, cleanup) => {
        if (!element || reduce) return
        cycle.previous = performance.now()
        cycle.frame = requestAnimationFrame(methods.advance)
        cleanup(() => cancelAnimationFrame(cycle.frame))
    }, { flush: 'post' })
</script>

<template>
    <NuxtChip
        v-model:show="show"
        :as="as"
        :text="text"
        :size="size"
        :color="color"
        :position="position"
        :inset="standalone || inset"
        :standalone="standalone"
        :class="{ 'ui-chip-motion': motion, 'ui-chip-content': text !== undefined || !!slots.content }"
        :ui="theme"
    >
        <slot />
        <template v-if="motion" #content>
            <svg viewBox="-50 -50 100 100" aria-hidden="true" :class="recipe.fill[color]">
                <path ref="path" d="M-50 0a50 50 0 1 0 100 0a50 50 0 1 0 -100 0Z" />
            </svg>
        </template>
        <template v-else-if="$slots.content" #content>
            <slot name="content" />
        </template>
    </NuxtChip>
</template>
