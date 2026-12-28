<script setup lang="ts">
    import { MOTION_QUERY } from '../../../ui.const'

    const props = defineProps<{ field?: HTMLInputElement | HTMLTextAreaElement }>()

    const mirror = useTemplateRef<HTMLSpanElement>('mirror')
    const state = ref<{ composing?: boolean, position?: { left: string, top: string, height: string } }>({})

    const methods = {
        compose() {
            state.value.composing = true
            state.value.position = undefined
        },
        resume() {
            state.value.composing = undefined
            methods.measure()
        },
        measure() {
            const field = props.field
            const copy = mirror.value
            if (!field || !copy || field.readOnly || field.disabled || state.value.composing
                || field.selectionStart === null || field.selectionStart !== field.selectionEnd
                || window.matchMedia(`${MOTION_QUERY}, (forced-colors: active)`).matches) {
                state.value.position = undefined
                return
            }

            const style = getComputedStyle(field)
            const multiline = field instanceof HTMLTextAreaElement
            const height = parseFloat(style.fontSize)
            const value = field.type === 'password' ? '•'.repeat(field.value.length) : field.value
            Object.assign(copy.style, {
                width: `${field.clientWidth}px`,
                font: style.font,
                lineHeight: style.lineHeight,
                letterSpacing: style.letterSpacing,
                textAlign: style.textAlign,
                textTransform: style.textTransform,
                direction: style.direction,
                padding: style.padding,
                whiteSpace: multiline ? style.whiteSpace : 'pre',
                overflowWrap: style.overflowWrap,
                tabSize: style.tabSize,
            })

            // Measure the collapsed selection, including an empty last line.
            const text = document.createTextNode(`${value}\u200b`)
            copy.replaceChildren(text)
            const range = document.createRange()
            range.setStart(text, field.selectionStart)
            range.collapse(true)
            const caret = range.getBoundingClientRect()
            const bounds = copy.getBoundingClientRect()
            copy.replaceChildren()

            const left = caret.left - bounds.left - field.scrollLeft
            const top = caret.top - bounds.top - field.scrollTop + (caret.height - height) / 2
            if (!caret.height || top < -1 || top + height > field.clientHeight + 1 || left < -1 || left > field.clientWidth + 1) {
                state.value.position = undefined
                return
            }
            state.value.position = {
                left: `${field.offsetLeft + left - (value || style.direction === 'rtl' ? 0 : 2)}px`,
                top: `${field.offsetTop + top}px`,
                height: `${height}px`,
            }
        },
    }

    onMounted(() => {
        const field = props.field
        if (!field) return
        const controller = new AbortController()
        const options = { signal: controller.signal }
        const observer = new ResizeObserver(methods.measure)
        observer.observe(field)
        field.addEventListener('compositionstart', methods.compose, options)
        field.addEventListener('compositionend', methods.resume, options)
        field.addEventListener('input', methods.measure, options)
        field.addEventListener('scroll', methods.measure, options)
        document.addEventListener('selectionchange', methods.measure, options)
        window.matchMedia(`${MOTION_QUERY}, (forced-colors: active)`).addEventListener('change', methods.measure, options)
        onBeforeUnmount(() => {
            controller.abort()
            observer.disconnect()
        })
        methods.measure()
    })
</script>

<template>
    <span class="pointer-events-none invisible absolute top-0 left-0 size-0 overflow-hidden" aria-hidden="true">
        <span ref="mirror" class="block" />
    </span>
    <span
        v-if="state.position"
        data-slot="caret"
        aria-hidden="true"
        class="pointer-events-none absolute w-0.5 animate-pulse rounded-full bg-current/50 text-default motion-reduce:hidden forced-colors:hidden"
        :style="state.position"
    />
</template>
