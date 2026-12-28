<script setup lang="ts">
    import NuxtProgressGroup from '@nuxt/ui/components/ProgressGroup.vue'
    import { tv } from '@nuxt/ui/utils/tv'
    import global from '../../../ui.theme'
    import Tooltip from '../../overlay/tooltip/Tooltip.vue'
    import Icon from '../icon/Icon.vue'
    import type { ProgressGroupItem, ProgressGroupProps, ProgressGroupSlots } from '@nuxt/ui'
    import defaults from '#build/ui/progress-group'

    defineOptions({ inheritAttrs: false })
    const props = withDefaults(defineProps<{
        as?: ProgressGroupProps['as']
        items?: (ProgressGroupItem & { tooltip?: boolean | string })[]
        highlight?: boolean
        tooltip?: boolean
        max?: number
        color?: ProgressGroupProps['color']
        size?: ProgressGroupProps['size']
        status?: boolean
        orientation?: ProgressGroupProps['orientation']
        theme?: ProgressGroupProps['ui']
    }>(), { color: global.defaultVariants.color })
    const slots = defineSlots<ProgressGroupSlots>()
    const id = useId()
    const group = useTemplateRef<{ $el: HTMLElement }>('group')
    const styles = tv(defaults)
    const state = ref<{ hover?: HTMLElement, focus?: HTMLElement, anchor?: HTMLElement, text?: string, open?: boolean }>({})

    const methods = {
        point(event: PointerEvent) {
            if (event.pointerType === 'touch') return
            const target = event.target instanceof HTMLElement ? event.target : undefined
            state.value.hover = target?.closest<HTMLElement>('[data-slot="segment"]') ?? undefined
        },
        focus(event: FocusEvent) {
            const target = event.target instanceof HTMLElement ? event.target : undefined
            state.value.hover = undefined
            state.value.focus = target?.matches('[data-slot="segment"]:focus-visible') ? target : undefined
        },
        // Nuxt exposes only legend slots. Keep its progressbar nodes as the keyboard targets.
        sync() {
            const root = group.value?.$el
            if (!root) return
            const segments = root.querySelectorAll<HTMLElement>(':scope > [data-slot="base"] > [data-slot="segment"]')
            const labels = root.querySelectorAll<HTMLElement>(':scope > [data-slot="list"] > [data-slot="item"]')
            const target = state.value.hover ?? state.value.focus
            let text: string | undefined
            segments.forEach((segment, index) => {
                const item = props.items?.[index]
                const value = Number(segment.getAttribute('aria-valuenow'))
                const tooltip = item?.tooltip ?? props.tooltip
                const enabled = value > 0 && !!(props.highlight || tooltip)
                const active = enabled && target === segment
                segment.toggleAttribute('data-highlight', active && !!props.highlight)
                labels[index]?.toggleAttribute('data-highlight', active && !!props.highlight)
                if (enabled) segment.tabIndex = 0
                else segment.removeAttribute('tabindex')
                if (active && tooltip) {
                    const percent = Math.round(value / Number(segment.getAttribute('aria-valuemax')) * 100)
                    text = typeof tooltip === 'string' ? tooltip : [item?.label, `${percent}%`].filter(Boolean).join(' / ')
                    state.value.anchor = segment.querySelector<HTMLElement>('[data-slot="indicator"]') ?? segment
                    segment.setAttribute('aria-describedby', id)
                }
                else segment.removeAttribute('aria-describedby')
            })
            if (text) state.value.text = text
            state.value.open = !!text || undefined
        },
        resolveMarker(item: ProgressGroupItem) {
            const color = item.color ?? props.color
            const semantic = Object.hasOwn(defaults.variants.color, color)
            const ui = styles({ size: props.size, color: semantic ? color as keyof typeof defaults.variants.color : undefined })
            const slot = item.icon ? 'itemLeadingIcon' : 'itemLeadingDot'
            return {
                'data-slot': slot,
                class: ui[slot]({ class: [props.theme?.[slot], item.ui?.[slot]] }),
                style: semantic ? undefined : { [item.icon ? 'color' : 'backgroundColor']: color },
            }
        },
    }

    const leading = computed<string[]>(() => {
        const names = new Set<string>()
        for (const item of props.items ?? []) {
            const name = `${item.slot ?? 'item'}-leading`
            if (item.icon && !slots[name]) names.add(name)
        }
        return [...names]
    })

    const content = computed<{ sideOffset: number } | undefined>(() => {
        if (props.orientation === 'vertical' || !(props.status || slots.status)) return
        const status = group.value?.$el.querySelector<HTMLElement>(':scope > [data-slot="status"]')
        if (status) return { sideOffset: status.offsetHeight + 20 }
    })

    onMounted(methods.sync)
    watch(() => [state.value.hover, state.value.focus, props.highlight, props.tooltip, props.items, props.max], methods.sync, { deep: true, flush: 'post' })
</script>

<template>
    <NuxtProgressGroup
        ref="group" v-bind="$attrs"
        @pointerover="methods.point" @pointerleave="state.hover = undefined"
        @focusin="methods.focus" @focusout="state.focus = undefined"
        :as="as" :items="items" :max="max" :status="status" :size="size" :color="color"
        :orientation="orientation" :ui="theme"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope" />
        </template>
        <template v-for="name in leading" :key="name" #[name]="{ item }: { item: ProgressGroupItem }">
            <Icon v-if="item.icon" :name="item.icon as UI.Icon.Name" v-bind="methods.resolveMarker(item)" />
            <span v-else v-bind="methods.resolveMarker(item)" />
        </template>
    </NuxtProgressGroup>
    <Tooltip
        v-if="state.anchor"
        :id="id" :reference="state.anchor" :open="!!state.open" :text="state.text" :content="content"
        :location="orientation === 'vertical' ? 'right' : 'top'" arrow
        @update:open="state.open = $event || undefined"
    />
</template>
