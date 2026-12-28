<script setup lang="ts" generic="T extends number | number[] = number">
    import NuxtSlider from '@nuxt/ui/components/Slider.vue'
    import { computed, ref } from 'vue'
    import { useFieldValue } from '../../../composables/useFormModel'
    import Tooltip from '../../overlay/tooltip/Tooltip.vue'
    import { SLIDER_THUMB } from './Slider.const'
    import type { Hint } from '../../overlay/tooltip/Tooltip.types'
    import type { SliderProps } from '@nuxt/ui'

    defineOptions({ inheritAttrs: false })
    const props = defineProps<Hint & {
        name?: string
        min?: number
        max?: number
        step?: number
        disabled?: boolean
        inverted?: boolean
        minStepsBetweenThumbs?: number
        orientation?: SliderProps['orientation']
        color?: SliderProps['color']
        size?: SliderProps['size']
        defaultValue?: T
        theme?: SliderProps['ui']
    } & /* @vue-ignore */ Pick<SliderProps, 'as' | 'class'>>()
    const local = defineModel<T>()
    const model = useFieldValue(() => props.name, local)
    const state = ref<{ hover?: HTMLElement, focus?: HTMLElement }>({})
    const methods = {
        focus(event: FocusEvent) {
            state.value.hover = undefined
            state.value.focus = methods.thumb(event)
        },
        thumb(event: Event) {
            return event.target instanceof HTMLElement ? event.target.closest<HTMLElement>(SLIDER_THUMB) ?? undefined : undefined
        },
    }
    const fill = computed(() => {
        const value = model.value ?? props.defaultValue
        if (Array.isArray(value) && value.length > 1) return
        return props.inverted ? 'end' : 'start'
    })
    const anchor = computed<HTMLElement | undefined>(() => state.value.hover ?? state.value.focus)
    const label = computed<string>(() => {
        if (typeof props.tooltip === 'string') return props.tooltip
        const value = model.value ?? props.defaultValue ?? props.min ?? 0
        if (!Array.isArray(value)) return String(value)
        const thumb = anchor.value
        if (!thumb?.parentElement) return ''
        const index = Array.from(thumb.parentElement.querySelectorAll(SLIDER_THUMB)).indexOf(thumb)
        return String(value[index] ?? '')
    })
</script>

<template>
    <NuxtSlider
        v-bind="$attrs" v-model="model" :name="name" :default-value="defaultValue"
        :min="min" :max="max" :step="step" :min-steps-between-thumbs="minStepsBetweenThumbs"
        :orientation="orientation" :inverted="inverted" :disabled="disabled"
        :color="color" :size="size" :ui="theme" :data-fill="fill"
        @pointerover="state.hover = methods.thumb($event)" @pointerleave="state.hover = undefined"
        @focusin="methods.focus" @focusout="state.focus = undefined"
    />
    <Tooltip
        v-if="tooltip && !disabled"
        :location="orientation === 'vertical' ? 'right' : 'top'" arrow :text="label"
        v-bind="typeof tooltip === 'object' ? tooltip : {}"
        :reference="anchor" :open="!!anchor"
        :content="{ ...typeof tooltip === 'object' && tooltip.content }"
    />
</template>
