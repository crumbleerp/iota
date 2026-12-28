<script setup lang="ts">
    import { hslToRgbChannels, labToLinearSrgb, linearToRgbChannels, oklchToLinear } from '@colordx/core'
    import { hsvToRgbChannels } from '@colordx/core/plugins/hsv'
    import { linearToP3Channels } from '@colordx/core/plugins/p3'
    import { useFormField } from '@nuxt/ui/composables/useFormField'
    import { useFieldValue } from '../../../composables/useFormModel'
    import recipe from './ColorPicker.theme'
    import colors from './ColorPicker.utils'
    import type { Color } from './ColorPicker.types'
    import type { Component } from 'vue'

    const props = withDefaults(defineProps<{
        as?: string | Component
        format?: Color.Format
        gamut?: Color.Gamut
        defaultValue?: string
        disabled?: boolean
        size?: keyof typeof recipe.variants.size
        throttle?: number
        label?: string
        name?: string
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
    }>(), { as: 'div', format: 'hex', gamut: 'srgb', defaultValue: '#FFFFFF', label: 'Color', throttle: 50 })
    const local = defineModel<string>()
    const model = useFieldValue(() => props.name, local)
    const { disabled, emitFormChange, emitFormInput, name, ariaAttrs } = useFormField<typeof props>(props)
    const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
    const initial = model.value ?? props.defaultValue
    const state = ref<{
        source: string
        point: Color.Point
        output?: string
        pointer?: number
        time: number
    }>({ source: initial, point: colors.locate(initial, props.format), time: 0 })

    const PLANE_OPACITY = 0.38
    const PLANE_DENSITY = 2

    /** Convert the signed gamut margin into pixel distance and blend partial stroke coverage. */
    function drawBoundary({ data, width }: ImageData, margins: Float32Array, scale: number): void {
        for (let i = 0; i < margins.length; i++) {
            const margin = margins[i]!
            const x = i % width
            const dx = margins[x === width - 1 ? i : i + 1]! - margins[x ? i - 1 : i]!
            const dy = margins[i + width < margins.length ? i + width : i]! - margins[i >= width ? i - width : i]!
            const index = i * 4
            if (margin < 0) data[index + 3] = PLANE_OPACITY * 255
            if (Math.abs(margin) > Math.abs(dx) + Math.abs(dy)) continue
            const gradient = Math.sqrt(dx * dx + dy * dy) / 2
            if (!gradient) continue
            const coverage = Math.min(1, (scale + 1) / 2 - Math.abs(margin) / gradient)
            if (coverage <= 0) continue
            const alpha = coverage + (1 - coverage) * data[index + 3]! / 255
            const ink = data[index + 1]! > 153 ? 24 : 249
            for (let channel = index; channel < index + 3; channel++) {
                const value = data[channel]!
                data[channel] = value + (ink - value) * coverage / alpha
            }
            data[index + 3] = alpha * 255
        }
    }

    /** Rasterize the two free channels, marking the selected gamut boundary before clipping. */
    const plane = {
        draw(canvas: HTMLCanvasElement, format: Color.Format, z: number, gamut: Color.Gamut): void {
            const wide = format === 'lab' || format === 'oklch'
            const context = canvas.getContext('2d', { colorSpace: wide ? 'display-p3' : 'srgb' })
            if (!context) return
            const p3 = context.getContextAttributes?.().colorSpace === 'display-p3'
            const scale = wide ? Math.min(window.devicePixelRatio, PLANE_DENSITY) : 1
            const width = Math.round(canvas.clientWidth * scale)
            const height = Math.round(canvas.clientHeight * scale)
            if (!width || !height) return
            if (canvas.width !== width) canvas.width = width
            if (canvas.height !== height) canvas.height = height
            const frame = context.createImageData(width, height)
            const margins = wide ? new Float32Array(width * height) : undefined
            for (let row = 0; row < height; row++) {
                const y = (row + 0.5) / height
                for (let column = 0; column < width; column++) {
                    const x = (column + 0.5) / width
                    const pixel = row * width + column
                    const index = pixel * 4
                    let rgb: [number, number, number]
                    if (margins) {
                        const linear = format === 'lab'
                            ? labToLinearSrgb(100 - z * 100, x * 250 - 125, 125 - y * 250)
                            : oklchToLinear(1 - y, x * 0.4, z * 360)
                        const display = linearToP3Channels(...linear)
                        const [r, g, b] = gamut === 'display-p3' ? display : linear
                        margins[pixel] = Math.min(r, g, b, 1 - r, 1 - g, 1 - b)
                        rgb = p3 ? display : linearToRgbChannels(...linear)
                    } else {
                        const convert = format === 'hsl' ? hslToRgbChannels : hsvToRgbChannels
                        rgb = convert(z * 360, x * 100, 100 - y * 100)
                    }
                    frame.data[index] = rgb[0] * 255
                    frame.data[index + 1] = rgb[1] * 255
                    frame.data[index + 2] = rgb[2] * 255
                    frame.data[index + 3] = 255
                }
            }
            if (margins) drawBoundary(frame, margins, scale)
            context.putImageData(frame, 0, 0)
        },
    }

    const methods = {
        publish() {
            const value = colors.resolve(state.value.source, props.format)
            if (!value || value === model.value) return
            state.value.output = value
            model.value = value
            emitFormInput()
        },
        move(point: Color.Point, finish = true) {
            if (disabled.value) return
            state.value.point = point
            state.value.source = colors.sample(point, props.format)
            const time = performance.now()
            if (finish || time - state.value.time >= props.throttle) {
                state.value.time = time
                methods.publish()
            }
            if (finish) emitFormChange()
        },
        drag(event: PointerEvent) {
            if (disabled.value || !event.isPrimary || !(event.currentTarget instanceof HTMLElement)) return
            const target = event.currentTarget
            if (event.type === 'pointerdown' && event.button === 0) {
                target.setPointerCapture(event.pointerId)
                state.value.pointer = event.pointerId
                state.value.time = -Infinity
            }
            if (event.pointerId !== state.value.pointer) return
            const bounds = target.getBoundingClientRect()
            const x = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width))
            const y = Math.min(1, Math.max(0, (event.clientY - bounds.top) / bounds.height))
            const end = event.type === 'pointerup'
            methods.move(target.dataset.slot === 'track' ? { ...state.value.point, z: y } : { ...state.value.point, x, y }, end)
            if (end) state.value.pointer = undefined
        },
        release() {
            if (state.value.pointer === undefined) return
            state.value.pointer = undefined
            methods.publish()
        },
        navigate(event: KeyboardEvent) {
            if (!(event.currentTarget instanceof HTMLElement) || !['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
            event.preventDefault()
            const point = { ...state.value.point }
            const horizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight'
            const planeAxis = horizontal ? 'x' : 'y'
            const axis = event.currentTarget.dataset.slot === 'track' ? 'z' : planeAxis
            const reverse = axis === 'z' && lightness.value
            const decrease = event.key === 'ArrowLeft' || event.key === 'ArrowDown'
            let sign = decrease ? -1 : 1
            if (axis === 'y' || reverse) sign *= -1
            point[axis] = Math.max(0, Math.min(1, point[axis] + sign * (event.shiftKey ? 0.1 : 0.01)))
            if (event.key === 'Home') point[axis] = Number(reverse)
            if (event.key === 'End') point[axis] = Number(!reverse)
            methods.move(point)
        },
        draw() {
            if (canvas.value) plane.draw(canvas.value, props.format, state.value.point.z, props.gamut)
        },
    }

    const ui = computed<ReturnType<typeof recipe>>(() => recipe({ size: props.size, disabled: disabled.value }))
    const wide = computed<boolean>(() => props.format === 'lab' || props.format === 'oklch')
    const preview = computed<string>(() => wide.value && !/^(?:device-)?cmyk/i.test(state.value.source) && colors.parse(state.value.source).isValid() ? state.value.source : colors.read(state.value.source) ?? '#FFFFFF')
    const lightness = computed<boolean>(() => props.format === 'lab')

    const track = computed<string>(() => {
        if (lightness.value) return 'linear-gradient(white, black)'
        if (props.format === 'oklch') return 'linear-gradient(in oklch increasing hue, oklch(72% .17 0), oklch(72% .17 120), oklch(72% .17 240), oklch(72% .17 360))'
        return 'linear-gradient(red, yellow, lime, cyan, blue, magenta, red)'
    })

    watch(() => model.value ?? props.defaultValue, value => {
        if (value === state.value.output) return
        state.value.output = undefined
        state.value.source = value
        state.value.point = colors.locate(value, props.format)
    })
    watch(() => props.format, () => {
        state.value.point = colors.locate(state.value.source, props.format)
    })
    watch(canvas, (element, _, cleanup) => {
        if (!element) return
        const observer = new ResizeObserver(methods.draw)
        observer.observe(element)
        cleanup(() => observer.disconnect())
    }, { flush: 'post' })
    watch([() => props.format, () => props.gamut, () => state.value.point.z], methods.draw, { flush: 'post' })
</script>

<template>
    <component :is="as" role="group" :aria-label="label" :class="ui.root({ class: theme?.root })" v-bind="ariaAttrs">
        <input v-if="name" type="hidden" :name="name" :value="model ?? defaultValue" :disabled="disabled">
        <div :class="ui.picker({ class: theme?.picker })">
            <button
                type="button" data-slot="selector" :class="ui.selector({ class: theme?.selector })" :disabled="disabled"
                :aria-label="label + ' plane, use arrow keys. ' + preview"
                @pointerdown="methods.drag" @pointermove="methods.drag" @pointerup="methods.drag" @lostpointercapture="methods.release"
                @keydown="methods.navigate"
            >
                <canvas :key="String(wide)" ref="canvas" :class="ui.selectorBackground({ class: theme?.selectorBackground })" aria-hidden="true" />
                <span :class="ui.selectorThumb({ class: theme?.selectorThumb })" data-slot="selectorThumb" :style="{ left: state.point.x * 100 + '%', top: state.point.y * 100 + '%', backgroundColor: preview }" />
            </button>
            <button
                type="button" data-slot="track" role="slider" aria-orientation="vertical"
                :aria-label="lightness ? 'Lightness' : 'Hue'" :aria-valuemin="0" :aria-valuemax="lightness ? 100 : 360"
                :aria-valuenow="Math.round(lightness ? 100 - state.point.z * 100 : state.point.z * 360)"
                :class="ui.track({ class: theme?.track })" :disabled="disabled"
                :style="{ background: track }"
                @pointerdown="methods.drag" @pointermove="methods.drag" @pointerup="methods.drag" @lostpointercapture="methods.release"
                @keydown="methods.navigate"
            >
                <span :class="ui.trackThumb({ class: theme?.trackThumb })" data-slot="trackThumb" :style="{ top: state.point.z * 100 + '%', backgroundColor: preview }" />
            </button>
        </div>
    </component>
</template>
