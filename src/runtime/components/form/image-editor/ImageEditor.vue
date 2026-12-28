<script setup lang="ts">
    import { useLocale } from '@nuxt/ui/composables/useLocale'
    import { useMediaQuery, useResizeObserver } from '@vueuse/core'
    import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef, watch } from 'vue'
    import UIAlert from '../../element/alert/Alert.vue'
    import UIBadge from '../../element/badge/Badge.vue'
    import UIButton from '../../element/button/Button.vue'
    import UICard from '../../element/card/Card.vue'
    import UITransition from '../../element/transition/Transition.vue'
    import Loader from '../../internal/loader/Loader.vue'
    import UITabs from '../../navigation/tabs/Tabs.vue'
    import UIDialog from '../../overlay/dialog/Dialog.vue'
    import UIFieldForm from '../field-form/FieldForm.vue'
    import UISlider from '../slider/Slider.vue'
    import { EDITOR_ADJUSTMENTS, EDITOR_LABELS, EDITOR_PRESETS, EDITOR_RATIOS, EDITOR_TOOLS } from './ImageEditor.const'
    import recipe from './ImageEditor.theme'
    import editor from './ImageEditor.utils'
    import type { Editor } from './ImageEditor.types'
    import type { Tabs } from '../../navigation/tabs/Tabs.types'

    const props = withDefaults(defineProps<{
        src: File | Blob | string
        output?: Editor.Output
        round?: boolean
        format?: 'image/webp' | 'image/jpeg' | 'image/png'
        quality?: number
        tools?: Editor.Tool[]
        name?: string
        loading?: boolean
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
    }>(), {
        output: () => ({ max: 2048 }), format: 'image/webp', quality: 0.92,
        tools: () => [...EDITOR_TOOLS], name: 'image',
    })
    const emit = defineEmits<{ submit: [file: File], error: [error: unknown] }>()
    const open = defineModel<boolean>('open', { default: true })
    const { code } = useLocale()
    const narrow = useMediaQuery('(max-width: 360px), (orientation: landscape) and (max-width: 740px) and (max-height: 540px)')
    const compact = useMediaQuery('(max-height: 540px) and (orientation: landscape)')
    const stage = useTemplateRef<HTMLElement>('stage')
    const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
    const thumbs = useTemplateRef<HTMLElement>('thumbs')
    const source = shallowRef<HTMLImageElement>()
    const state = ref<{
        edit: Editor.Edit
        history: Editor.Edit[]
        index: number
        tab?: string | number
        failed?: boolean
        saving?: boolean
        error?: boolean
        dragging?: boolean
        compare?: boolean
        preview?: Editor.Edit['preset']
        adjustment?: typeof EDITOR_ADJUSTMENTS[number]['key']
    }>({ edit: editor.create(), history: [editor.create()], index: 0 })
    const pointers = new Map<number, { x: number, y: number }>()
    let url: string | undefined
    let revision = 0
    let animation = 0
    let wheel: ReturnType<typeof setTimeout> | undefined
    let thumbnails: ReturnType<typeof setTimeout> | undefined

    const methods = {
        release() {
            revision++
            if (url) URL.revokeObjectURL(url)
            url = undefined
            clearTimeout(wheel)
            clearTimeout(thumbnails)
            cancelAnimationFrame(animation)
            pointers.clear()
        },
        async load() {
            methods.release()
            const current = revision
            state.value = { edit: editor.create(), history: [editor.create()], index: 0 }
            source.value = undefined
            const image = new Image()
            image.crossOrigin = 'anonymous'
            if (typeof props.src !== 'string') url = URL.createObjectURL(props.src)
            image.src = url ?? String(props.src)
            try {
                await image.decode()
                if (revision === current) source.value = image
            } catch (error) {
                if (revision !== current) return
                state.value.failed = true
                emit('error', error)
            }
        },
        clamp() {
            if (source.value) editor.clamp(source.value, state.value.edit, editor.frame(1, 1, ratio.value))
        },
        commit() {
            clearTimeout(wheel)
            methods.clamp()
            const data = state.value
            if (JSON.stringify(data.edit) === JSON.stringify(data.history[data.index])) return
            data.history.splice(data.index + 1, Infinity, { ...data.edit })
            data.index++
        },
        restore(step: number) {
            clearTimeout(wheel)
            const data = state.value
            const snapshot = data.history[data.index + step]
            if (!snapshot) return
            data.index += step
            data.edit = { ...snapshot }
        },
        reset() {
            state.value.edit = editor.create()
            methods.commit()
        },
        crop(value: unknown) {
            if (value === undefined) return
            Object.assign(state.value.edit, { ratio: typeof value === 'number' ? value : undefined, tx: 0, ty: 0 })
            methods.commit()
        },
        rotate(direction: number) {
            const edit = state.value.edit
            const image = source.value
            if (!image) return
            const before = editor.frame(1, 1, ratio.value)
            const scale = editor.scale(image, edit, before)
            edit.turns = (edit.turns + direction + 4) % 4
            const after = editor.frame(1, 1, ratio.value)
            const factor = editor.scale(image, edit, after) / scale
            const x = edit.tx
            edit.tx = -direction * edit.ty * before.h * factor / after.w
            edit.ty = direction * x * before.w * factor / after.h
            methods.commit()
        },
        flip(axis: 'flipX' | 'flipY') {
            const edit = state.value.edit
            const horizontal = (axis === 'flipX') !== !!(edit.turns % 2)
            const key = horizontal ? 'flipX' : 'flipY'
            edit[key] = !edit[key] || undefined
            edit.straighten *= -1
            if (axis === 'flipX') edit.tx *= -1
            else edit.ty *= -1
            methods.commit()
        },
        scrollPresets(event: WheelEvent) {
            if (event.deltaX || event.ctrlKey || event.shiftKey || !event.deltaY) return
            const list = thumbs.value?.querySelector<HTMLElement>('[role="tablist"]')
            if (!list || list.scrollWidth <= list.clientWidth) return
            event.preventDefault()
            list.scrollLeft += event.deltaY * (event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : 1)
        },
        previewPreset(event: PointerEvent) {
            if (event.pointerType === 'touch' || !(event.target instanceof Element)) return
            const key = event.target.closest('[role="tab"]')?.querySelector<HTMLCanvasElement>('canvas[data-preset]')?.dataset.preset
            state.value.preview = EDITOR_PRESETS.find(item => item.key === key)?.key
        },
        preset(value?: string | number) {
            const preset = EDITOR_PRESETS.find(item => item.key === value)
            if (!preset) return
            state.value.preview = undefined
            state.value.edit.preset = preset.key
            methods.commit()
        },
        selectAdjustment(value?: string | number) {
            state.value.adjustment = EDITOR_ADJUSTMENTS.find(item => item.key === value)?.key
        },
        draw() {
            cancelAnimationFrame(animation)
            animation = requestAnimationFrame(methods.paint)
        },
        resolveFrame(dpr = 1) {
            const area = stage.value!
            const width = area.clientWidth
            const height = area.clientHeight
            const margin = Math.min(40, width * 0.065, height * 0.065)
            const frame = editor.frame(width, height, ratio.value, margin)
            return {
                x: (area.offsetLeft + frame.x) * dpr,
                y: (area.offsetTop + frame.y) * dpr,
                w: frame.w * dpr,
                h: frame.h * dpr,
            }
        },
        paint() {
            const target = canvas.value
            const image = source.value
            if (!target || !stage.value || !image || !target.clientWidth || !target.clientHeight) return
            const dpr = window.devicePixelRatio
            const width = Math.round(target.clientWidth * dpr)
            const height = Math.round(target.clientHeight * dpr)
            if (target.width !== width) target.width = width
            if (target.height !== height) target.height = height
            const frame = methods.resolveFrame(dpr)
            const edit = { ...state.value.edit }
            editor.clamp(image, edit, frame)
            if (tab.value === 'filters' && state.value.preview) edit.preset = state.value.preview
            if (state.value.compare) {
                const { tx, ty, zoom, flipX, flipY, turns, straighten } = edit
                Object.assign(edit, editor.create(), { tx, ty, zoom, flipX, flipY, turns, straighten })
            }
            editor.paint(target, image, frame, edit)
            editor.outline(target, frame, props.round, !!state.value.dragging, dpr)
        },
        schedulePreviews() {
            clearTimeout(thumbnails)
            if (thumbs.value) thumbnails = setTimeout(methods.preview, 90)
        },
        preview() {
            const image = source.value
            if (!image) return
            const sample = thumbs.value?.querySelector<HTMLCanvasElement>('canvas[data-preset]')
            if (!sample?.clientWidth || !sample.clientHeight) return
            const width = sample.clientWidth * 2
            const height = sample.clientHeight * 2
            const w = Math.max(width, height * ratio.value)
            const h = w / ratio.value
            const frame = { x: (width - w) / 2, y: (height - h) / 2, w, h }
            for (const thumb of thumbs.value?.querySelectorAll<HTMLCanvasElement>('canvas[data-preset]') ?? []) {
                const preset = EDITOR_PRESETS.find(item => item.key === thumb.dataset.preset)
                if (!preset) continue
                if (thumb.width !== width) thumb.width = width
                if (thumb.height !== height) thumb.height = height
                const edit = { ...state.value.edit, preset: preset.key, intensity: 100 }
                editor.clamp(image, edit, frame)
                editor.paint(thumb, image, frame, edit)
            }
        },
        down(event: PointerEvent) {
            if (!crop.value || busy.value || event.button !== 0 || pointers.size >= 2) return
            canvas.value?.setPointerCapture(event.pointerId)
            pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
            state.value.dragging = true
        },
        move(event: PointerEvent) {
            const previous = pointers.get(event.pointerId)
            const element = canvas.value
            if (!previous || !element) return
            const other = [...pointers.values()].find(point => point !== previous)
            const frame = methods.resolveFrame()
            const edit = state.value.edit
            if (other) {
                const distance = Math.max(1, Math.hypot(previous.x - other.x, previous.y - other.y))
                const rect = element.getBoundingClientRect()
                const x = ((previous.x + other.x) / 2 - rect.left - frame.x - frame.w / 2) / frame.w
                const y = ((previous.y + other.y) / 2 - rect.top - frame.y - frame.h / 2) / frame.h
                editor.zoom(edit, edit.zoom * Math.hypot(event.clientX - other.x, event.clientY - other.y) / distance, x, y)
            }
            edit.tx += (event.clientX - previous.x) / frame.w / pointers.size
            edit.ty += (event.clientY - previous.y) / frame.h / pointers.size
            pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
            methods.clamp()
        },
        up(event: PointerEvent) {
            if (!pointers.delete(event.pointerId) || pointers.size) return
            state.value.dragging = undefined
            methods.commit()
        },
        zoom(value: number) {
            editor.zoom(state.value.edit, value, 0, 0)
            methods.clamp()
        },
        wheel(event: WheelEvent) {
            if (!crop.value || busy.value) return
            event.preventDefault()
            const rect = canvas.value!.getBoundingClientRect()
            const frame = methods.resolveFrame()
            const x = (event.clientX - rect.left - frame.x - frame.w / 2) / frame.w
            const y = (event.clientY - rect.top - frame.y - frame.h / 2) / frame.h
            editor.zoom(state.value.edit, state.value.edit.zoom * Math.exp(-event.deltaY * 0.0015), x, y)
            methods.clamp()
            clearTimeout(wheel)
            wheel = setTimeout(methods.commit, 300)
        },
        key(event: KeyboardEvent) {
            if (busy.value || !crop.value) return
            const edit = state.value.edit
            const step = event.shiftKey ? 0.1 : 0.01
            switch (event.key) {
            case 'ArrowUp': edit.ty -= step; break
            case 'ArrowDown': edit.ty += step; break
            case 'ArrowLeft': edit.tx -= step; break
            case 'ArrowRight': edit.tx += step; break
            case '+': case '=': methods.zoom(edit.zoom + 0.1); break
            case '-': methods.zoom(edit.zoom - 0.1); break
            default: return
            }
            event.preventDefault()
            methods.commit()
        },
        async submit() {
            const image = source.value
            if (!image || busy.value) return
            const current = revision
            state.value.saving = true
            state.value.error = undefined
            try {
                const target = document.createElement('canvas')
                const { width, height } = dimensions.value
                target.width = width
                target.height = height
                const frame = { x: 0, y: 0, w: width, h: height }
                const edit = { ...state.value.edit }
                editor.clamp(image, edit, frame)
                editor.paint(target, image, frame, edit)
                const blob = await new Promise<Blob | null>(resolve => target.toBlob(resolve, props.format, props.quality))
                if (current !== revision) return
                if (!blob) throw new Error('Image encoding failed')
                const extension = blob.type.slice(6).replace('jpeg', 'jpg')
                emit('submit', new File([blob], `${props.name}.${extension}`, { type: blob.type }))
                open.value = false
            } catch (error) {
                if (current !== revision) return
                state.value.error = true
                emit('error', error)
            } finally {
                if (current === revision) state.value.saving = undefined
            }
        },
    }
    const text = computed<typeof EDITOR_LABELS[keyof typeof EDITOR_LABELS]>(() => code.value.startsWith('ru') ? EDITOR_LABELS.ru : EDITOR_LABELS.en)
    const crop = computed<boolean>(() => props.tools.includes('crop'))
    const busy = computed<boolean>(() => !!props.loading || !!state.value.saving || !source.value)
    const ratio = computed<number>(() => source.value ? editor.ratio(source.value, state.value.edit, props.output, props.round) : 1)
    const dimensions = computed<{ width: number, height: number }>(() => source.value ? editor.output(source.value, state.value.edit, props.output, props.round) : { width: 0, height: 0 })
    const tabs = computed<Tabs.Item[]>(() => {
        const result: Tabs.Item[] = []
        if (crop.value || props.tools.includes('rotate')) result.push({ label: text.value.tabs.frame, value: 'frame', slot: 'frame' })
        if (props.tools.includes('adjust')) result.push({ label: text.value.tabs.adjust, value: 'adjust', slot: 'adjust' })
        if (props.tools.includes('filters')) result.push({ label: text.value.tabs.filters, value: 'filters', slot: 'filters' })
        return result
    })
    const tab = computed<string | number | undefined>(() => tabs.value.find(item => item.value === state.value.tab)?.value ?? tabs.value[0]?.value)
    const adjustment = computed<typeof EDITOR_ADJUSTMENTS[number]>(() => EDITOR_ADJUSTMENTS.find(item => item.key === state.value.adjustment) ?? EDITOR_ADJUSTMENTS[0])
    const styles = computed<ReturnType<typeof recipe>>(() => recipe({ compact: compact.value, crop: crop.value, disabled: busy.value }))
    const toolbar = computed(() => ({
        list: styles.value.strip({ class: ['w-full', props.theme?.strip] }),
        group: styles.value.group({ class: props.theme?.group }),
        trigger: styles.value.trigger({ class: [tab.value === 'filters' && styles.value.filter({ class: props.theme?.filter }), props.theme?.trigger] }),
    }))
    watch([source, ratio, thumbs, () => state.value.edit], methods.schedulePreviews, { deep: true })
    useResizeObserver(thumbs, methods.schedulePreviews)
    watch(tab, () => { state.value.preview = undefined })
    watch([source, ratio, () => state.value.preview, () => state.value.compare, () => state.value.edit, () => state.value.dragging, () => props.round, () => state.value.tab, tabs], methods.draw, { deep: true })
    watch(() => state.value.edit, () => { state.value.compare = undefined }, { deep: true })
    useResizeObserver(canvas, methods.draw)
    useResizeObserver(stage, methods.draw)
    onMounted(() => watch([open, () => props.src], ([visible]) => {
        if (visible) methods.load()
        else methods.release()
    }, { immediate: true }))
    onBeforeUnmount(methods.release)
    defineExpose({ submit: methods.submit, reset: methods.reset })
</script>

<template>
    <UIDialog v-model:open="open" fullscreen :theme="{ content: 'border-0', body: 'overflow-hidden' }" :title="text.title" :description="text.canvas" :close="false" :dismissible="!state.saving">
        <template #content>
            <div :class="styles.root({ class: theme?.root })">
                <img v-if="source" :src="source.src" alt="" :class="styles.background({ class: theme?.background })" />
                <div ref="stage" :class="styles.stage({ class: theme?.stage })" :aria-busy="busy && !state.failed">
                    <canvas
                        v-show="source" ref="canvas" :class="styles.canvas({ class: theme?.canvas })"
                        :tabindex="crop && !busy ? 0 : undefined" :aria-label="text.canvas"
                        @pointerdown="methods.down" @pointermove="methods.move" @pointerup="methods.up"
                        @pointercancel="methods.up" @lostpointercapture="methods.up" @wheel="methods.wheel" @keydown="methods.key"
                    />
                    <UIAlert v-if="state.failed" color="error" variant="soft" :title="text.error">
                        <template #actions><UIButton :label="text.retry" size="sm" @click="methods.load" /></template>
                    </UIAlert>
                    <Loader v-else-if="!source" class="text-ivory" />
                </div>
                <div :class="styles.workspace({ class: theme?.workspace })">
                    <div :class="styles.header({ class: theme?.header })">
                        <div :class="styles.row({ class: theme?.row })">
                            <UIButton icon="x" variant="ghost" size="sm" :aria-label="text.close" :disabled="state.saving" @click="open = false" />
                            <UITabs v-if="tabs.length > 1" v-model="state.tab" :items="tabs" :label="text.tools" size="sm" variant="solid" color="neutral" :content="false" :inert="busy" />
                        </div>
                        <UIButton :aria-label="text.done" class="shrink-0" :label="narrow ? undefined : text.done" icon="check" :disabled="busy" :loading="state.saving || loading" @click="methods.submit" />
                    </div>
                    <div :class="styles.panel({ class: theme?.panel })">
                        <UIAlert v-if="state.error" color="error" variant="soft" :title="text.save" />
                        <UICard variant="soft" :separator="!!tab" :theme="{ header: styles.bar({ class: theme?.bar }), body: styles.body({ class: theme?.body }) }">
                            <template #header>
                                <div :class="styles.actions({ class: theme?.actions })">
                                    <div :class="styles.history({ class: theme?.history })">
                                        <UIButton icon="eye" size="sm" :variant="state.compare ? 'solid' : 'ghost'" :aria-label="text.compare" :aria-pressed="!!state.compare" :tooltip="text.compare" :disabled="busy" @click="state.compare = !state.compare || undefined" />
                                        <UIButton icon="undo" size="sm" variant="ghost" :tooltip="text.undo" :aria-label="text.undo" :disabled="busy || !state.index" @click="methods.restore(-1)" />
                                        <UIButton icon="redo" size="sm" variant="ghost" :tooltip="text.redo" :aria-label="text.redo" :disabled="busy || state.index + 1 === state.history.length" @click="methods.restore(1)" />
                                        <UIButton :label="text.reset" size="sm" variant="ghost" :disabled="busy || !state.index" @click="methods.reset" />
                                    </div>
                                    <UIBadge v-if="source" color="neutral" variant="subtle" size="sm" :class="theme?.dimensions">
                                        {{ dimensions.width }} × {{ dimensions.height }}<template v-if="!narrow"> px</template>
                                    </UIBadge>
                                </div>
                            </template>
                            <div v-if="tab" class="grid grid-cols-1" :inert="busy">
                                <UITransition variant="blur">
                                    <div v-if="tab === 'frame'" key="frame" :class="styles.controls({ class: theme?.controls })">
                                        <div v-if="tools.includes('rotate') || (crop && !round && 'max' in output)" :class="styles.tools({ class: theme?.tools })">
                                            <UITabs
                                                v-if="crop && !round && 'max' in output"
                                                :items="[{ icon: { name: 'ratio-original', size: 20 }, tooltip: { text: text.ratios.image, location: 'top' }, 'aria-label': text.ratios.image, value: 'image' }, ...EDITOR_RATIOS.map(item => ({ ...item, tooltip: { text: item.tooltip, location: 'top' as const }, icon: { name: item.icon, size: 20 }, value: item.key }))]"
                                                :theme="{ list: styles.strip({ class: theme?.strip }) }"
                                                :label="text.ratio" size="sm" color="primary" variant="soft" :content="false"
                                                :model-value="state.edit.ratio ?? 'image'" @update:model-value="methods.crop"
                                            />
                                            <div v-if="tools.includes('rotate')" role="group" :aria-label="text.rotate" :class="styles.transforms({ class: theme?.transforms })">
                                                <UIButton size="sm" icon="rotate-ccw" variant="ghost" :aria-label="text.left" :tooltip="text.left" @click="methods.rotate(-1)" />
                                                <UIButton size="sm" icon="rotate-cw" variant="ghost" :aria-label="text.right" :tooltip="text.right" @click="methods.rotate(1)" />
                                                <UIButton size="sm" icon="arrow-left-right" variant="ghost" :aria-label="text.flipX" :tooltip="text.flipX" @click="methods.flip('flipX')" />
                                                <UIButton size="sm" icon="arrow-up-down" variant="ghost" :aria-label="text.flipY" :tooltip="text.flipY" @click="methods.flip('flipY')" />
                                            </div>
                                        </div>
                                        <div class="grid auto-cols-fr grid-flow-col gap-6">
                                            <UIFieldForm v-if="crop" :label="text.zoom" :hint="Math.round(state.edit.zoom * 100) + '%'">
                                                <UISlider v-model="state.edit.zoom" :aria-label="text.zoom" :min="1" :max="4" :step="0.01" @change="methods.commit" />
                                            </UIFieldForm>
                                            <UIFieldForm v-if="tools.includes('rotate')" :label="text.straighten" :hint="state.edit.straighten + '°'">
                                                <UISlider v-model="state.edit.straighten" :aria-label="text.straighten" :min="-45" :max="45" :step="0.5" @change="methods.commit" />
                                            </UIFieldForm>
                                        </div>
                                    </div>
                                    <div v-else-if="tab === 'adjust'" key="adjust" :class="styles.controls({ class: theme?.controls })">
                                        <UITabs
                                            :items="EDITOR_ADJUSTMENTS.map(item => ({
                                                icon: { name: item.icon, size: 20 }, value: item.key,
                                                'aria-label': text.adjustments[item.key],
                                                tooltip: { text: text.adjustments[item.key], location: 'top' as const },
                                            }))"
                                            :theme="toolbar"
                                            :label="text.tabs.adjust" size="sm" color="primary" variant="soft" :content="false"
                                            :model-value="adjustment.key" @update:model-value="methods.selectAdjustment"
                                        />
                                        <UIFieldForm :label="text.adjustments[adjustment.key]" :hint="String(state.edit[adjustment.key])">
                                            <UISlider :key="adjustment.key" v-model="state.edit[adjustment.key]" :aria-label="text.adjustments[adjustment.key]" :min="adjustment.min" :max="adjustment.max" @change="methods.commit" />
                                        </UIFieldForm>
                                    </div>
                                    <div v-else key="filters" ref="thumbs" :class="styles.controls({ class: theme?.controls })" @vue:mounted="methods.draw">
                                        <UITabs
                                            :items="EDITOR_PRESETS.map(item => ({
                                                value: item.key, 'aria-label': text.presets[item.key],
                                                tooltip: { text: text.presets[item.key], location: 'top' as const },
                                            }))"
                                            :theme="toolbar"
                                            @wheel="methods.scrollPresets" @pointerover="methods.previewPreset" @pointerleave="state.preview = undefined" @pointercancel="state.preview = undefined"
                                            :label="text.tabs.filters" size="sm" color="primary" variant="soft" :content="false"
                                            :model-value="state.edit.preset" @update:model-value="methods.preset"
                                        >
                                            <template #default="{ item }">
                                                <canvas v-if="item" :data-preset="item.value" aria-hidden="true" :class="styles.preview({ class: theme?.preview })" />
                                            </template>
                                        </UITabs>
                                        <UIFieldForm :label="text.presets[state.preview ?? state.edit.preset] + ' · ' + text.intensity" :hint="state.edit.intensity + '%'">
                                            <UISlider v-model="state.edit.intensity" :disabled="state.edit.preset === 'none'" :aria-label="text.intensity" :min="0" :max="100" @change="methods.commit" />
                                        </UIFieldForm>
                                    </div>
                                </UITransition>
                            </div>
                        </UICard>
                    </div>
                </div>
            </div>
        </template>
    </UIDialog>
</template>
