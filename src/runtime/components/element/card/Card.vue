<script setup lang="ts">
    import { resolveAs } from '@nuxt/ui/utils'
    import { tv } from '@nuxt/ui/utils/tv'
    import { normalizeClass } from 'vue'
    import global from '../../../ui.theme'
    import Actions from '../../internal/actions/Actions.vue'
    import UISeparator from '../separator/Separator.vue'
    import UITitle from '../title/Title.vue'
    import embedded from './Card.embedded'
    import type { CardActions } from './Card.types'
    import type { Separator } from '../separator/Separator.types'
    import type { CardProps, CardSlots } from '@nuxt/ui'
    import recipe from '#build/ui/card'

    const props = withDefaults(defineProps<CardActions & {
        color?: keyof typeof global.variants.color
        as?: CardProps['as']
        title?: string
        description?: string
        variant?: CardProps['variant']
        separator?: boolean | Separator.Line
        embedded?: boolean
        flush?: boolean
        theme?: CardProps['ui'] & { wrapper?: unknown, actions?: unknown }
    }>(), { color: 'neutral', variant: 'outline', separator: undefined })
    const slots = defineSlots<CardSlots & { actions?: () => unknown }>()
    const layout = embedded()
    const hasActions = computed<boolean>(() => !!props.actions?.length || !!slots.actions)

    const config = useAppConfig()
    const styles = tv({ extend: recipe, ...config.ui.card })
    const ui = computed<ReturnType<typeof styles>>(() => styles({ variant: props.variant }))
    const hasHeader = computed<boolean>(() => [slots.header, props.title, props.description, slots.title, slots.description, hasActions.value].some(Boolean))
    const divider = computed<Separator.Line | undefined>(() => {
        if (props.separator === false || (props.separator === undefined && props.variant === 'soft')) return
        if (typeof props.separator === 'object') return props.separator
        if (props.embedded) return {}
        return { theme: { border: props.variant === 'solid' ? 'border-current/15' : 'border-current/10' } }
    })

    function resolveSurface() {
        if (props.color === 'neutral') return
        if (props.variant === 'solid') return global.variants.color[props.color].base
        return [global.surface[props.color][props.variant], props.variant === 'soft' && 'text-soot']
    }
</script>

<template>
    <component
        :is="resolveAs(as, { root: 'div' }).root" data-slot="root"
        :class="ui.root({ class: [resolveSurface(), props.embedded && layout.root(), theme?.root] })"
    >
        <div v-if="hasHeader" data-slot="header" :class="ui.header({ class: [(props.embedded || hasActions) && layout.header(), theme?.header] })">
            <slot name="header">
                <UITitle
                    :as="as?.title ?? 'div'"
                    :title="title"
                    :description="description"
                    :theme="{
                        root: normalizeClass([(props.embedded || hasActions) && layout.wrapper(), theme?.wrapper]),
                        title: normalizeClass(theme?.title),
                        description: normalizeClass(theme?.description),
                    }"
                >
                    <template v-if="$slots.title" #title><slot name="title" /></template>
                    <template v-if="$slots.description" #description><slot name="description" /></template>
                </UITitle>
                <div v-if="hasActions" data-slot="actions" :class="layout.actions({ class: normalizeClass(theme?.actions) })">
                    <Actions :actions="actions"><slot name="actions" /></Actions>
                </div>
            </slot>
        </div>
        <UISeparator v-if="divider && hasHeader && ($slots.default || $slots.footer)" decorative v-bind="divider" />
        <div v-if="$slots.default" data-slot="body" :class="ui.body({ class: [props.embedded && layout.body({ custom: flush }), theme?.body] })">
            <slot />
        </div>
        <UISeparator v-if="divider && $slots.default && $slots.footer" decorative v-bind="divider" />
        <div v-if="$slots.footer" data-slot="footer" :class="ui.footer({ class: [props.embedded && layout.footer(), theme?.footer] })">
            <slot name="footer" />
        </div>
    </component>
</template>
