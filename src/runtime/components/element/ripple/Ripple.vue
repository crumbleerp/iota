<script setup lang="ts">
    import { prefersReducedMotion, resolvePress } from '../../../composables/useMotion'
    import recipe from './Ripple.theme'

    const props = defineProps<{
        loop?: boolean
        color?: keyof typeof recipe.variants.color
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
    }>()

    const layer = useTemplateRef<HTMLSpanElement>('layer')

    const state = ref<{ sequence: number; waves: { id: number; x: number; y: number; diameter: number }[] }>({ sequence: 0, waves: [] })

    const methods = {
        play(event?: MouseEvent) {
            if (!layer.value || prefersReducedMotion()) return

            const bounds = layer.value.getBoundingClientRect()
            const { x, y } = resolvePress(bounds, event)
            state.value.waves.push({
                id: ++state.value.sequence,
                x,
                y,
                diameter: 2 * Math.hypot(Math.max(x, bounds.width - x), Math.max(y, bounds.height - y)),
            })
        },
        finish(id: number) {
            state.value.waves = state.value.waves.filter(wave => wave.id !== id)
        },
    }

    const styles = computed<ReturnType<typeof recipe>>(() => recipe({ color: props.color }))

    defineExpose({ play: methods.play })
</script>

<template>
    <span ref="layer" aria-hidden="true" :class="styles.layer({ class: [loop && 'ripple-bounds', theme?.layer] })">
        <span v-if="loop" :class="styles.ripple({ class: theme?.ripple })" class="ripple-loop" />
        <span
            v-for="wave in state.waves"
            :key="wave.id"
            :class="styles.ripple({ class: theme?.ripple })"
            :style="{ left: wave.x + 'px', top: wave.y + 'px', width: wave.diameter + 'px' }"
            @animationend="methods.finish(wave.id)"
            @animationcancel="methods.finish(wave.id)"
        />
    </span>
</template>
