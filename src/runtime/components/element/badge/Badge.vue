<script setup lang="ts" generic="Name extends UI.Icon.Name">
    import { useFieldGroup } from '@nuxt/ui/composables/useFieldGroup'
    import { useControlIcons } from '../../../composables/useControlIcons'
    import { useMotion } from '../../../composables/useMotion'
    import ripple from '../../internal/colorful-ripple/ColorfulRipple.theme'
    import ControlContent from '../../internal/control-content/ControlContent.vue'
    import { BLUR } from '../transition/Transition.const'
    import { BADGE_INSET } from './Badge.const'
    import geometry, { type Curtain } from './Badge.motion'
    import recipe, { BADGE_CONTENT } from './Badge.theme'
    import type { Badge } from './Badge.types'
    import type { BadgeProps } from '@nuxt/ui'
    import type { VNode } from 'vue'

    const props = withDefaults(defineProps<Badge.Props<Name>>(), { as: 'span', square: undefined, trailing: undefined })
    const slots = defineSlots<{
        default?: (scope: { ui: ReturnType<typeof BADGE_CONTENT> }) => VNode[]
        leading?: (scope: { ui: ReturnType<typeof BADGE_CONTENT> }) => VNode[]
        trailing?: (scope: { ui: ReturnType<typeof BADGE_CONTENT> }) => VNode[]
    }>()
    const { icons } = useControlIcons(props)
    const group = useFieldGroup<BadgeProps>(props)
    const motion = useMotion()
    const surface = useTemplateRef<HTMLSpanElement>('surface')
    const film = useTemplateRef<HTMLSpanElement>('film')
    const cursor = { x: 0, y: 0, vx: 0, vy: 0, angle: 0, goal: 0, frame: 0, time: 0 }
    const ray: {
        origin?: Curtain.Point
        inner?: Curtain.Point
        target: Curtain.Point
        box: Curtain.Bounds
        edge: Curtain.Point[]
    } = { target: { x: 0, y: 0 }, box: { width: 0, height: 0, radii: [] }, edge: [] }

    const methods = {
        enter(event: PointerEvent) {
            const layer = surface.value?.parentElement
            if (!layer || !surface.value || motion.reduced.value || event.pointerType === 'touch') return
            const rect = layer.getBoundingClientRect()
            const style = getComputedStyle(layer)
            const { width, height } = rect
            const limit = Math.min(width, height) / 2
            if (limit <= BADGE_INSET) return
            ray.box = {
                width, height,
                radii: [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius]
                    .map(radius => Math.min(limit, radius.endsWith('%') ? limit : parseFloat(radius))),
            }
            const point = { x: event.clientX - rect.left, y: event.clientY - rect.top }
            const before = { x: point.x - event.movementX, y: point.y - event.movementY }
            if (geometry.contains(before, ray.box)) {
                before.x += (point.x - width / 2) * 100
                before.y += (point.y - height / 2) * 100
                if (geometry.contains(before, ray.box)) before.y = -height
            }
            ray.origin = geometry.cross(before, point, ray.box)
            ray.target = ray.origin
            ray.inner = undefined
            cursor.x = ray.origin.x
            cursor.y = ray.origin.y
            cursor.vx = cursor.vy = 0
            cursor.angle = cursor.goal = Math.atan2(point.y - before.y, point.x - before.x)
            motion.animate(surface.value, [BLUR.enter, BLUR.visible], BLUR.resolveTiming(surface.value))
            methods.track(event)
        },
        track(event: PointerEvent) {
            if (!film.value || !ray.origin || motion.reduced.value) return
            const rect = film.value.getBoundingClientRect()
            const point = { x: event.clientX - rect.left, y: event.clientY - rect.top }
            if (!ray.inner && geometry.contains(point, ray.box, BADGE_INSET)) {
                ray.inner = geometry.cross(ray.target, point, ray.box, BADGE_INSET)
            }
            ray.target = point
            const dx = point.x - ray.origin.x
            const dy = point.y - ray.origin.y
            const distance = Math.hypot(dx, dy)
            const angle = Math.atan2(dy, dx)
            if (ray.inner) {
                const base = Math.atan2(ray.inner.y - ray.origin.y, ray.inner.x - ray.origin.x)
                const center = Math.hypot(point.x - rect.width / 2, point.y - rect.height / 2)
                const weight = geometry.smooth((distance - BADGE_INSET) / 12) * geometry.smooth((center - 4) / 14)
                cursor.goal = base + weight * Math.max(-0.55, Math.min(0.55, Math.atan2(Math.sin(angle - base), Math.cos(angle - base))))
            } else if (distance > 1) cursor.goal = angle
            if (cursor.frame) return
            cursor.time = performance.now()
            cursor.frame = requestAnimationFrame(methods.tick)
        },
        tick(time: number) {
            cursor.frame = 0
            if (!film.value || !ray.origin) return
            const dt = Math.min(0.04, Math.max(0, time - cursor.time) / 1000)
            cursor.time = time
            const delta = cursor.goal - cursor.angle
            cursor.angle += Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-32 * dt))
            const steps = Math.ceil(dt * 300)
            for (let i = 0; i < steps; i++) {
                cursor.vx += ((ray.target.x - cursor.x) * 2000 - 76 * cursor.vx) * dt / steps
                cursor.vy += ((ray.target.y - cursor.y) * 2000 - 76 * cursor.vy) * dt / steps
                cursor.x += cursor.vx * dt / steps
                cursor.y += cursor.vy * dt / steps
            }
            const { x, y, angle, vx, vy } = cursor
            const { width, height } = ray.box
            const distance = Math.hypot(x - ray.origin.x, y - ray.origin.y)
            const bend = geometry.smooth((Math.hypot(x - width / 2, y - height / 2) - 3) / 14)
            const extent = Math.hypot(width, height) + 5
            const c = Math.cos(angle)
            const s = Math.sin(angle)
            ray.edge = []
            for (let i = -40; i <= 40; i++) {
                const v = extent * i / 40
                const u = -bend * v * v / (2.6 * distance + 1)
                ray.edge.push({ x: x + c * u - s * v, y: y + s * u + c * v })
            }
            const back = Math.max(extent, bend * extent * extent / (2.6 * distance + 1))
            film.value.style.clipPath = geometry.polygon([
                { x: x - back * c + extent * s, y: y - back * s - extent * c },
                ...ray.edge,
                { x: x - back * c - extent * s, y: y - back * s + extent * c },
            ])
            film.value.style.opacity = String(geometry.smooth(distance / 4))
            if (Math.hypot(ray.target.x - x, ray.target.y - y, vx / 40, vy / 40) > 0.012 || Math.abs(Math.sin(delta / 2)) > 0.0001) {
                cursor.frame = requestAnimationFrame(methods.tick)
            }
        },
        leave(event: PointerEvent) {
            if (!film.value || !surface.value || !ray.origin) return
            const rect = film.value.getBoundingClientRect()
            const exit = geometry.cross({ x: event.clientX - rect.left, y: event.clientY - rect.top }, ray.target, ray.box)
            const opacity = Number(film.value.style.opacity)
            if (opacity && !motion.reduced.value) {
                const drop = surface.value.cloneNode() as HTMLSpanElement
                const tint = film.value.cloneNode() as HTMLSpanElement
                const style = getComputedStyle(surface.value)
                drop.style.opacity = style.opacity
                tint.style.transformOrigin = `${exit.x}px ${exit.y}px`
                drop.append(tint)
                surface.value.after(drop)
                motion.animate(drop, [{ filter: style.filter }, { filter: BLUR.leave.filter }], {
                    ...BLUR.resolveTiming(drop), fill: 'forwards',
                })
                const animation = motion.animate(tint, geometry.collapse(ray.box, ray.edge, opacity), {
                    duration: 380, easing: 'cubic-bezier(.29,.05,.36,1)', fill: 'forwards',
                })
                animation?.addEventListener('finish', () => drop.remove())
                animation?.addEventListener('cancel', () => drop.remove())
            }
            methods.reset()
        },
        reset() {
            for (const animation of surface.value?.getAnimations() ?? []) animation.cancel()
            cancelAnimationFrame(cursor.frame)
            cursor.frame = 0
            ray.origin = undefined
            if (film.value) film.value.style.opacity = '0'
        },
    }

    const ui = BADGE_CONTENT()
    const compact = computed<boolean>(() => props.square ?? (
        props.label === undefined && !slots.default && !slots.leading && !slots.trailing && !props.avatar
        && icons.value.leading.length + icons.value.trailing.length === 1
    ))

    watch(motion.reduced, methods.reset)
    onBeforeUnmount(methods.reset)
</script>

<template>
    <component
        :is="as"
        data-slot="base"
        @pointerenter="methods.enter"
        @pointermove="methods.track"
        @pointerleave="methods.leave"
        @pointercancel="methods.reset"
        :class="recipe({ color, variant, size: group.size.value, fieldGroup: group.orientation.value, square: compact, class: theme?.base })"
    >
        <span aria-hidden="true" :class="ui.layer()">
            <span ref="surface" class="absolute inset-0">
                <span ref="film" :class="ui.curtain({ class: ripple({ color: color ?? 'primary', variant }).ripple() })" />
            </span>
        </span>
        <slot name="leading" :ui="ui">
            <ControlContent
                :embedded="embedded || as === 'button' || as === 'a'" :items="icons.leading" :avatar="avatar" :chip="chip" slot-name="leadingIcon"
                :icon-class="ui.leadingIcon({ class: theme?.leadingIcon })"
                :avatar-class="ui.leadingAvatar({ class: theme?.leadingAvatar })"
            />
        </slot>
        <slot :ui="ui">
            <span v-if="label !== undefined" data-slot="label" :class="ui.label({ class: theme?.label })">{{ label }}</span>
        </slot>
        <slot name="trailing" :ui="ui">
            <ControlContent :embedded="embedded || as === 'button' || as === 'a'" :items="icons.trailing" slot-name="trailingIcon" :icon-class="ui.trailingIcon({ class: theme?.trailingIcon })" />
        </slot>
    </component>
</template>
