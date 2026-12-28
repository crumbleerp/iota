<script setup lang="ts">
    import NuxtPagination from '@nuxt/ui/components/Pagination.vue'
    import { useLocale } from '@nuxt/ui/composables/useLocale'
    import { useElementSize } from '@vueuse/core'
    import { computed, nextTick, useTemplateRef, watch } from 'vue'
    import { resolveIconName } from '../../../composables/useControlIcons'
    import { useIndicator } from '../../../composables/useIndicator'
    import { useMotion } from '../../../composables/useMotion'
    import global from '../../../ui.theme'
    import UIButton from '../../element/button/Button.vue'
    import UIIcon from '../../element/icon/Icon.vue'
    import { BLUR } from '../../element/transition/Transition.const'
    import indicatorTheme from '../../internal/indicator/Indicator.theme'
    import Indicator from '../../internal/indicator/Indicator.vue'
    import { PAGINATION_CONTROLS, PAGINATION_ICONS } from './Pagination.const'
    import styles from './Pagination.theme'
    import type { PaginationProps, PaginationSlots } from '@nuxt/ui'

    defineOptions({ inheritAttrs: false })
    const props = withDefaults(defineProps<{
        as?: PaginationProps['as']
        defaultPage?: number
        total?: number
        itemsPerPage?: number
        siblingCount?: number
        showEdges?: boolean
        showControls?: boolean
        disabled?: boolean
        color?: PaginationProps['color']
        activeColor?: PaginationProps['activeColor']
        variant?: PaginationProps['variant']
        activeVariant?: PaginationProps['activeVariant']
        size?: PaginationProps['size']
        firstIcon?: string
        prevIcon?: string
        nextIcon?: string
        lastIcon?: string
        ellipsisIcon?: string
        to?: PaginationProps['to']
        theme?: PaginationProps['ui']
    }>(), {
        as: 'nav', defaultPage: 1, total: 0, itemsPerPage: 10, showControls: true,
        color: 'neutral', variant: 'ghost', activeColor: global.defaultVariants.color, activeVariant: 'soft', size: 'sm',
        ellipsisIcon: 'ellipsis',
    })
    const page = defineModel<number>('page')
    const slots = defineSlots<PaginationSlots>()
    const { dir } = useLocale()
    const root = useTemplateRef<HTMLElement>('root')
    const selection = useTemplateRef<InstanceType<typeof Indicator>>('selection')
    const { width } = useElementSize(root)
    const indicator = useIndicator()
    const motion = useMotion()
    const hover = useIndicator()
    const drop = useTemplateRef<InstanceType<typeof Indicator>>('drop')
    const count = computed<number>(() => Math.max(1, Math.ceil(props.total / Math.max(1, props.itemsPerPage))))
    const current = computed<number>(() => Math.min(count.value, Math.max(1, page.value ?? props.defaultPage)))
    const outlineMasks: Animation[] = []
    const methods = {
        select(next: number) {
            // Let the browser follow the original href before numbered links shift.
            if (props.to) setTimeout(() => { page.value = next }, 0)
            else page.value = next
        },
        outline(label: HTMLElement) {
            if (props.variant !== 'outline') return 'none'
            const shadow = getComputedStyle(label).boxShadow
            if (shadow !== 'none') return shadow
            return getComputedStyle(label.closest('[data-page-button]') ?? label).boxShadow
        },
        center(element: HTMLElement) {
            const rect = element.getBoundingClientRect()
            return rect.left + rect.width / 2
        },
        resolveIcon(control: typeof PAGINATION_CONTROLS[number]) {
            const reverse = { first: 'last', prev: 'next', next: 'prev', last: 'first' } as const
            const custom = props[`${control}Icon` as const]
            if (custom) return resolveIconName(custom)
            return PAGINATION_ICONS[dir.value === 'rtl' ? reverse[control] : control]
        },
        resolveLink(control: typeof PAGINATION_CONTROLS[number]) {
            const target = { first: 1, prev: current.value - 1, next: current.value + 1, last: count.value }[control]
            if (target > 0 && target <= count.value && target !== current.value) return props.to?.(target)
        },
        follow(event: PointerEvent | FocusEvent) {
            const target = event.currentTarget
            if (!(target instanceof HTMLElement) || props.disabled || target.hasAttribute('data-selected')) return
            if (event instanceof PointerEvent && event.pointerType === 'touch') return
            if (event.type === 'focus' && !target.matches(':focus-visible')) return
            hover.follow(drop.value?.surface ?? null, target, true, event)
        },
        labels() {
            return Array.from(root.value?.querySelectorAll<HTMLElement>('[data-number]:not([aria-hidden])') ?? [])
        },
        async leave(element: Element, done: () => void) {
            element.setAttribute('aria-hidden', 'true')
            await nextTick()
            if (methods.labels().some(label => label.textContent === element.textContent)) return done()
            const animation = motion.animate(element, [BLUR.visible, BLUR.leave], BLUR.resolveTiming(element))
            if (!animation) return done()
            try {
                await animation.finished
            } catch (error) {
                if (!(error instanceof DOMException && error.name === 'AbortError')) throw error
            } finally {
                done()
            }
        },
        selected() {
            return root.value?.querySelector<HTMLElement>('[data-selected="true"]')
        },
    }
    watch(current, async () => {
        hover.hide(drop.value?.surface ?? null)
        const previous = methods.selected()
        const positions = new Map(methods.labels().map(label => [label.textContent, {
            center: methods.center(label),
            color: getComputedStyle(label).color,
            shadow: methods.outline(label),
        }]))
        for (const mask of outlineMasks.splice(0)) mask.cancel()
        await nextTick()
        const target = methods.selected()
        const surface = selection.value?.surface
        if (!target || !surface) return
        const destination = positions.get(String(current.value))
        const center = methods.center(target)
        const shift = destination && previous === target ? destination.center - center : 0
        const shiftDelay = Math.abs(shift) > 1 ? motion.duration * 0.4 : 0
        const slide = shiftDelay ? { offset: shift, delay: shiftDelay } : undefined
        const radius = slide ? Math.min(0.5, target.offsetWidth / (2 * Math.abs(shift))) : 0
        indicator.transfer(surface, previous ?? null, target, true, undefined, slide)
        const framed = props.variant === 'outline' && !motion.reduced.value
        if (framed) {
            for (const leaving of root.value?.querySelectorAll<HTMLElement>('[data-number][aria-hidden]') ?? []) {
                leaving.style.boxShadow = positions.get(leaving.textContent)?.shadow ?? ''
            }
        }
        for (const label of methods.labels()) {
            const from = positions.get(label.textContent)
            for (const animation of label.getAnimations()) animation.cancel()
            const offset = from ? from.center - methods.center(label) : 0
            const button = label.closest<HTMLElement>('[data-page-button]')
            if (framed && button && (slide || button === target || button === previous || offset)) {
                const duration = shiftDelay + motion.duration
                const boxShadow = target === button ? 'none' : getComputedStyle(button).boxShadow
                if (target !== button) {
                    const clear = { boxShadow: 'none' }
                    const mask = motion.animate(button, [clear, clear], { duration })
                    if (mask) outlineMasks.push(mask)
                }
                const travel = shiftDelay || motion.duration
                const delay = target === button ? 0 : travel * 0.4
                motion.animate(label, [
                    { boxShadow: from?.shadow ?? boxShadow, easing: motion.easing(label) },
                    { boxShadow, offset: (travel - delay) / (duration - delay) },
                    { boxShadow },
                ], { delay, duration: duration - delay, easing: 'linear', fill: 'backwards' })
            }
            if (!from) {
                const timing = BLUR.resolveTiming(label)
                motion.animate(label, [BLUR.enter, BLUR.visible], { ...timing, delay: shiftDelay + motion.duration - timing.duration, fill: 'backwards' })
                continue
            }
            if (offset) motion.animate(label, [{ translate: `${offset}px` }, { translate: '0px' }], { delay: shiftDelay, fill: 'backwards' })
            const color = getComputedStyle(label).color
            const progress = slide ? (from.center - center) / shift : 0
            if (slide && progress > 0.01 && progress < 0.99 && from.color === color) {
                const active = getComputedStyle(target).color
                const start = Math.max(0, progress - radius)
                const end = Math.min(1, progress + radius)
                motion.animate(label, [
                    { color }, { color, offset: start }, { color: active, offset: start },
                    { color: active, offset: end }, { color, offset: end }, { color },
                ], { duration: shiftDelay })
            } else if (from.color !== color) {
                const entering = target.contains(label)
                const threshold = slide ? 1 - radius : 0.36
                const crossing = entering ? threshold : 1 - threshold
                motion.animate(label, [
                    { color: from.color }, { color: from.color, offset: crossing },
                    { color, offset: crossing }, { color },
                ], { duration: shiftDelay || motion.duration })
            }
        }
        if (root.value && root.value.scrollWidth > root.value.clientWidth) {
            target.scrollIntoView({ block: 'nearest', inline: 'nearest' })
        }
    })
</script>

<template>
    <div ref="root" :class="styles.root">
        <div class="relative mx-auto w-fit shrink-0">
            <Indicator v-if="variant === 'ghost' || variant === 'outline'" ref="drop" :class="indicatorTheme.surface" />
            <Indicator ref="selection" :class="styles.selection" />
            <NuxtPagination
                v-bind="$attrs" :as="as" :page="current" :total="total" :items-per-page="Math.max(1, itemsPerPage)"
                :sibling-count="siblingCount ?? (width && width < 360 ? 1 : 2)"
                :disabled="disabled" :show-edges="showEdges" :show-controls="showControls"
                :ui="theme" @update:page="methods.select"
            >
                <template v-for="control in PAGINATION_CONTROLS.filter(key => showControls || slots[key])" #[control]>
                    <slot :name="control">
                        <UIButton :icon="methods.resolveIcon(control)" :size="size" :color="color" :variant="variant" :to="methods.resolveLink(control)" />
                    </slot>
                </template>
                <template #item="scope">
                    <slot name="item" v-bind="scope">
                        <UIButton
                            v-if="scope.item.type === 'page'" :size="size" :color="color" :variant="variant"
                            :active="scope.item.value === current" :active-color="activeColor" :active-variant="activeVariant"
                            :to="to?.(scope.item.value)" :theme="{ base: styles.item, label: 'static' }" data-page-button square shared-indicator
                            @pointerenter="methods.follow" @focus="methods.follow"
                            @pointerleave="hover.hide(drop?.surface ?? null)" @blur="hover.hide(drop?.surface ?? null)"
                        >
                            <span class="grid place-items-center">
                                <Transition :css="false" @leave="methods.leave">
                                    <span :key="scope.item.value" data-number class="pointer-events-none absolute inset-0 grid place-items-center rounded-(--control-radius)">{{ scope.item.value }}</span>
                                </Transition>
                            </span>
                        </UIButton>
                    </slot>
                </template>
                <template #ellipsis="scope">
                    <slot name="ellipsis" v-bind="scope">
                        <span :class="styles.ellipsis"><UIIcon :name="resolveIconName(ellipsisIcon)" size="1em" /></span>
                    </slot>
                </template>
            </NuxtPagination>
        </div>
    </div>
</template>
