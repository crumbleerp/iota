<script setup lang="ts" generic="Name extends UI.Icon.Name">
    import NuxtAvatar from '@nuxt/ui/components/Avatar.vue'
    import { omit, pick, resolveAs } from '@nuxt/ui/utils'
    import { createVNode, defineComponent, h, type FunctionalComponent } from 'vue'
    import { renderHint } from '../../overlay/tooltip/Tooltip.utils'
    import Chip from '../chip/Chip.vue'
    import UIIcon from '../icon/Icon.vue'
    import { AVATAR_TRIGGER } from './Avatar.const'
    import type { Avatar } from './Avatar.types'
    import type { AvatarSlots } from '@nuxt/ui'

    defineOptions({ inheritAttrs: false })
    const props = defineProps<Avatar.Props<Name>>()
    defineSlots<AvatarSlots>()

    const attrs = useAttrs()

    const renderImage: FunctionalComponent<Record<string, unknown>> = attrs => {
        if (!props.src || typeof props.src === 'string') return
        const image = resolveAs(props.as, { root: 'span', img: 'img' }).img
        return [
            h(image, { ...attrs, class: [attrs.class, 'dark:hidden!'], src: props.src.light }),
            h(image, { ...attrs, class: [attrs.class, 'hidden! dark:block!'], src: props.src.dark }),
        ]
    }

    renderImage.inheritAttrs = false

    const AvatarRoot = defineComponent({
        inheritAttrs: false,
        render() {
            const element = resolveAs(props.as, { root: 'span' }).root
            const trigger = { ...this.$attrs, ...pick(attrs, AVATAR_TRIGGER) }
            return renderHint(props.tooltip, String(attrs.alt ?? attrs.text ?? ''), text => [createVNode(element, {
                ...trigger,
                ...(text && { tabindex: attrs.tabindex ?? 0, 'aria-label': attrs['aria-label'] ?? text }),
            }, this.$slots)])
        },
    })

    const AvatarChip = defineComponent({
        inheritAttrs: false,
        render() {
            return h(Chip, {
                ...this.$attrs,
                as: AvatarRoot,
                inset: true,
                ...(typeof props.chip === 'object' ? props.chip : {}),
            }, this.$slots)
        },
    })
</script>

<template>
    <NuxtAvatar
        v-bind="omit($attrs, AVATAR_TRIGGER)"
        :src="typeof src === 'object' ? src.light : src"
        :as="{ ...resolveAs(as, { root: 'span' }), root: chip ? AvatarChip : AvatarRoot, ...(typeof src === 'object' && { img: renderImage }) }"
        :ui="theme"
        :aria-label="$attrs['aria-label'] ?? $attrs.alt"
    >
        <template v-if="$slots.default || icon" #default>
            <slot>
                <UIIcon
                    v-if="icon"
                    v-bind="typeof icon === 'string' ? { name: icon } : icon"
                    embedded
                    data-slot="icon"
                    :class="theme?.icon"
                />
            </slot>
        </template>
    </NuxtAvatar>
</template>
