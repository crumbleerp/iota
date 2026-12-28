<script setup lang="ts">
    import { useLocale } from '@nuxt/ui/composables/useLocale'
    import Ripple from '../ripple/Ripple.vue'
    import recipe from './SkeletonGroup.theme'
    import type { VNode } from 'vue'

    defineProps<{
        label?: string
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
    }>()
    defineSlots<{ default(): VNode[] }>()

    const { t } = useLocale()
    const id = useId()
    const root = useTemplateRef<HTMLDivElement>('root')
    const styles = recipe()
    let observer: ResizeObserver | undefined
    let mutations: MutationObserver | undefined
    const state = ref<{ shapes: { x: number; y: number; width: number; height: number; radius: number }[] }>({ shapes: [] })

    const methods = {
        measure() {
            const group = root.value
            if (!group) return
            const bounds = group.getBoundingClientRect()
            const shapes = group.querySelectorAll<HTMLElement>('[data-skeleton]')
            state.value.shapes = Array.from(shapes).filter(item => item.closest('[data-skeleton-group]') === group).map(item => {
                const rect = item.getBoundingClientRect()
                const radius = getComputedStyle(item).borderTopLeftRadius
                // SVG clamps each axis separately. Keep circular ends on CSS pills.
                const diameter = Math.min(rect.width, rect.height)
                const pixels = radius.endsWith('%') ? diameter * parseFloat(radius) / 100 : parseFloat(radius)
                return {
                    x: rect.left - bounds.left - group.clientLeft,
                    y: rect.top - bounds.top - group.clientTop,
                    width: rect.width,
                    height: rect.height,
                    radius: Math.min(pixels, diameter / 2),
                }
            })
        },
        observe() {
            if (!root.value || !observer) return
            observer.disconnect()
            observer.observe(root.value)
            for (const item of root.value.querySelectorAll('[data-skeleton]')) observer.observe(item)
        },
        update(records: MutationRecord[]) {
            if (records.some(record => record.target instanceof Element && !record.target.closest('svg, [data-skeleton-effect]'))) methods.observe()
        },
    }

    onMounted(() => {
        if (!root.value) return
        observer = new ResizeObserver(methods.measure)
        mutations = new MutationObserver(methods.update)
        mutations.observe(root.value, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] })
        methods.observe()
    })
    onBeforeUnmount(() => {
        observer?.disconnect()
        mutations?.disconnect()
    })
</script>

<template>
    <div ref="root" data-skeleton-group role="status" :aria-label="label ?? t('skeleton.label')" :class="styles.root({ class: theme?.root })">
        <div class="contents" aria-hidden="true"><slot /></div>
        <svg aria-hidden="true" width="0" height="0" class="pointer-events-none absolute">
            <defs>
                <clipPath :id="id">
                    <rect v-for="(shape, index) in state.shapes" :key="index" :x="shape.x" :y="shape.y" :width="shape.width" :height="shape.height" :rx="shape.radius" />
                </clipPath>
            </defs>
        </svg>
        <Ripple
            v-if="state.shapes[0]"
            data-skeleton-effect
            loop
            :theme="{ layer: styles.layer({ class: theme?.layer }), ripple: styles.ripple({ class: theme?.ripple }) }"
            :style="{
                clipPath: 'url(#' + id + ')',
                '--ripple-x': state.shapes[0].x + Math.min(state.shapes[0].width, state.shapes[0].height) / 2 + 'px',
                '--ripple-y': state.shapes[0].y + state.shapes[0].height / 2 + 'px',
            }"
        />
    </div>
</template>
