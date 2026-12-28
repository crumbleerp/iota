<script setup lang="ts">
    import { getTransitionRawChildren, h, mergeProps, Transition as VueTransition, TransitionGroup, type VNode } from 'vue'
    import { resolveSeed, useMotion } from '../../../composables/useMotion'
    import { TRANSITION_SURFACE } from './Transition.const'

    defineOptions({ inheritAttrs: false })
    const props = withDefaults(defineProps<{
        variant?: 'blur' | 'bubble'
        group?: boolean
        tag?: string
        appear?: boolean
        mode?: 'out-in' | 'in-out' | 'default'
        origin?: { x: number, y: number } | (() => { x: number, y: number } | undefined)
    }>(), { variant: 'blur' })
    const slots = defineSlots<{ default: () => VNode[] }>()
    const attrs = useAttrs()
    const motion = useMotion()
    const spacing = new WeakMap<Element, Animation>()

    const methods = {
        enter(element: Element) {
            if (motion.reduced.value) return
            const surface = element.firstElementChild?.firstElementChild
            if (!(surface instanceof HTMLElement)) return
            const style = getComputedStyle(surface)
            surface.style.setProperty('--popup-surface', style.backgroundColor)
            surface.style.setProperty('--popup-border', style.borderTopColor)
            surface.style.setProperty('--popup-shadow', style.boxShadow)
            surface.style.setProperty('--popup-stroke', style.borderTopWidth)
            methods.space(element, true)
        },
        prepare(element: Element) {
            const point = typeof props.origin === 'function' ? props.origin() : props.origin
            const panel = element.firstElementChild
            const surface = panel?.firstElementChild
            if (motion.reduced.value || !(panel instanceof HTMLElement) || !(surface instanceof HTMLElement)) return
            const rect = surface.getBoundingClientRect()
            const seed = resolveSeed(rect.width, rect.height, point && { x: point.x - rect.left, y: point.y - rect.top })
            panel.style.setProperty('--collapse-height', `${panel.getBoundingClientRect().height}px`)
            surface.inert = true
            surface.style.setProperty('--origin-x', `${seed.left}px`)
            surface.style.setProperty('--origin-y', `${seed.top}px`)
            surface.style.setProperty('--seed-size', `${seed.diameter}px`)
            surface.style.setProperty('--start-width', `${rect.width}px`)
            surface.style.setProperty('--start-height', `${rect.height}px`)
            Object.assign(surface.style, {
                position: 'fixed', margin: '0', left: '0', top: '0',
                maxWidth: 'none',
            })
            const offset = surface.getBoundingClientRect()
            surface.style.left = `${rect.left - offset.left}px`
            surface.style.top = `${rect.top - offset.top}px`
        },
        release(element: Element) {
            spacing.get(element)?.cancel()
            spacing.delete(element)
        },
        space(element: Element, opening: boolean) {
            if (motion.reduced.value || !element.parentElement) return
            methods.release(element)
            const layout = getComputedStyle(element.parentElement)
            const gap = parseFloat(layout.rowGap)
            if (!gap) return
            const column = layout.display.includes('flex') && layout.flexDirection.startsWith('column')
            const grid = layout.display.includes('grid') && !layout.gridTemplateColumns.includes(' ')
            if (!column && !grid) return
            const next = element.nextElementSibling
            const sibling = next ?? element.previousElementSibling
            if (!sibling) return
            // An empty grid row still owns a gap until Vue removes it.
            const target = grid ? sibling : element
            const margin = (grid ? next : opening && !next) ? 'marginBlockStart' : 'marginBlockEnd'
            const animation = motion.animate(target, [{ [margin]: '0px' }, { [margin]: `-${gap}px` }], {
                composite: 'add', delay: opening ? 0 : 100, direction: opening ? 'reverse' : 'normal', fill: 'both',
            })
            if (animation) spacing.set(element, animation)
        },
        // Take leaving rows out of flow so Vue can move the remaining keys immediately.
        float(element: Element) {
            if (motion.reduced.value || !(element instanceof HTMLElement)) return
            const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = element
            Object.assign(element.style, {
                position: 'absolute', pointerEvents: 'none', margin: '0',
                left: `${offsetLeft }px`, top: `${offsetTop }px`, width: `${offsetWidth }px`, height: `${offsetHeight }px`,
            })
        },
        panels() {
            return getTransitionRawChildren(slots.default()).map(child =>
                h('div', { ...(child.key !== null && { key: child.key }), class: 'collapse-panel w-full' }, [
                    h('div', { class: 'min-h-0 min-w-0 overflow-clip rounded-xl' }, [child]),
                ]))
        },
    }

    const Render = ({ render }: { render: () => VNode[] }) => {
        const bubble = props.variant === 'bubble'
        const blur = props.group ? { onBeforeLeave: methods.float } : {}
        const hooks = bubble ? {
            duration: motion.reduced.value ? undefined : TRANSITION_SURFACE,
            onBeforeLeave: methods.prepare,
            onEnter: methods.enter,
            onLeave: (element: Element) => methods.space(element, false),
            onAfterEnter: methods.release, onAfterLeave: methods.release,
            onEnterCancelled: methods.release, onLeaveCancelled: methods.release,
        } : blur
        const options = mergeProps(attrs, { name: bubble ? 'collapse' : 'blur', appear: props.appear, css: !motion.reduced.value }, hooks)
        const content = bubble ? methods.panels : render
        return props.group
            ? h(TransitionGroup, { ...options, tag: props.tag }, content)
            : h(VueTransition, { ...options, mode: props.mode }, content)
    }
</script>

<template>
    <Render :render="slots.default" />
</template>
