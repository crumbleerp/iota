<script setup lang="ts">
    import AvatarGroup from '@nuxt/ui/components/AvatarGroup.vue'
    import { cloneVNode, createVNode, getTransitionRawChildren, normalizeClass, type FunctionalComponent, type VNode } from 'vue'
    import { useMotion } from '../../../composables/useMotion'
    import UIAvatar from '../avatar/Avatar.vue'
    import { AVATAR_INTERVAL, AVATAR_LIMIT } from './AvatarGroup.const'
    import recipe from './AvatarGroup.theme'
    import type { Avatar } from '../avatar/Avatar.types'
    import type { AvatarGroupProps, AvatarGroupSlots } from '@nuxt/ui'

    defineOptions({ inheritAttrs: false })
    const props = defineProps<{
        as?: AvatarGroupProps['as']
        size?: AvatarGroupProps['size']
        color?: AvatarGroupProps['color']
        max?: AvatarGroupProps['max']
        /** Rotate members without an overflow counter. */
        loop?: boolean
        /** Default tooltip for direct Avatar children. */
        tooltip?: Avatar.Props['tooltip']
        theme?: AvatarGroupProps['ui']
    }>()
    const slots = defineSlots<AvatarGroupSlots>()

    const attrs = useAttrs()
    const motion = useMotion()
    const root = shallowRef<HTMLElement>()
    const state = ref<{ index: number }>({ index: 0 })

    const methods = {
        attach(node: VNode) {
            root.value = node.el as HTMLElement
        },
        resolveMembers(items: VNode[]) {
            const limit = Number.parseInt(String(props.max ?? AVATAR_LIMIT), 10)
            const count = props.loop && limit > 0 ? Math.min(limit, items.length) : items.length
            return Array.from({ length: count }, (_, index) => {
                const member = items[(state.value.index + index) % items.length]!
                if (!props.tooltip || member.type !== UIAvatar || member.props?.tooltip !== undefined) return member
                return cloneVNode(member, { tooltip: props.tooltip })
            })
        },
        async advance() {
            const row = root.value
            if (!row || document.hidden || row.matches(':hover, :focus-within')) return
            const first = row.lastElementChild
            if (!first || !row.hasAttribute('data-loop')) return
            const direction = row.matches(':dir(rtl)') ? -1 : 1
            const step = first.previousElementSibling
                ? first.previousElementSibling.getBoundingClientRect().left - first.getBoundingClientRect().left
                : direction * first.clientWidth
            const exit = motion.animate(first, [
                { opacity: 1, transform: 'none' },
                { opacity: 0, transform: `translateX(${-step / 2}px) scale(0.75)`, filter: 'var(--motion-blur-out)' },
            ], { duration: motion.duration / 2, easing: 'ease-in' })
            if (exit) {
                try {
                    await exit.finished
                } catch {
                    return
                }
            }
            if (!props.loop || !row.isConnected || row.matches(':hover, :focus-within')) return
            state.value.index++
            await nextTick()
            for (const member of row.children) {
                const entering = member === row.firstElementChild
                if (member === row.lastElementChild && !entering) {
                    motion.animate(member, [{ '--avatar-open': 0 }, { '--avatar-open': 1 }])
                }
                motion.animate(member, [
                    {
                        transform: `translateX(${step}px)`,
                        opacity: entering ? 0 : 1,
                        filter: entering ? 'var(--motion-blur-in)' : 'none',
                    },
                    { transform: 'none', opacity: 1, filter: 'none' },
                ])
            }
        },
    }

    const renderGroup: FunctionalComponent = () => {
        const items = getTransitionRawChildren(slots.default?.() ?? [])
        return createVNode(AvatarGroup, {
            role: 'group',
            'data-loop': props.loop && items.length > 1 ? true : undefined,
            ...attrs,
            as: props.as,
            size: props.size,
            color: props.color,
            max: props.loop ? undefined : props.max,
            onVnodeMounted: methods.attach,
            ui: {
                root: normalizeClass([recipe.root, props.theme?.root]),
                base: normalizeClass([recipe.base, recipe.spacing[props.size ?? 'md'], props.theme?.base]),
            },
        }, { default: () => methods.resolveMembers(items) })
    }

    watch([root, () => props.loop, () => props.max], ([row, loop], _, cleanup) => {
        state.value.index = 0
        if (!row || !loop) return
        const timer = window.setInterval(methods.advance, AVATAR_INTERVAL)
        cleanup(() => window.clearInterval(timer))
    })
</script>

<template>
    <renderGroup />
</template>
