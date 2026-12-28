<script setup lang="ts" generic="T">
    import NuxtScrollArea from '@nuxt/ui/components/ScrollArea.vue'
    import { useScroll } from '@vueuse/core'
    import type { ScrollAreaProps, ScrollAreaSlots, ScrollAreaVirtualizeOptions } from '@nuxt/ui'

    const props = withDefaults(defineProps<{
        as?: ScrollAreaProps['as']
        orientation?: 'vertical' | 'horizontal'
        items?: T[]
        virtualize?: boolean | ScrollAreaVirtualizeOptions
        shadow?: boolean | { size?: number }
        theme?: ScrollAreaProps['ui']
    }>(), { orientation: 'vertical' })
    const emit = defineEmits<{ scroll: [scrolling: boolean] }>()
    defineSlots<ScrollAreaSlots<T>>()

    const area = useTemplateRef<{
        $el: HTMLElement
        virtualizer?: Parameters<NonNullable<ScrollAreaVirtualizeOptions['onChange']>>[0]
    }>('area')
    const external = computed<boolean>(() => typeof props.virtualize === 'object' && !!props.virtualize.getScrollElement)
    const { isScrolling } = useScroll(() => props.virtualize ? undefined : area.value?.$el)
    watch(isScrolling, scrolling => emit('scroll', scrolling))

    const lanes = computed(() => typeof props.virtualize === 'object' ? props.virtualize.lanes ?? 1 : 1)
    watch(lanes, async (_, __, cleanup) => {
        const list = area.value?.virtualizer
        if (!list || external.value || !list.scrollOffset) return
        const anchor = list.getVirtualItems().find(item => item.start >= (list.scrollOffset ?? 0))
        if (!anchor) return
        let cancelled = false
        cleanup(() => { cancelled = true })
        await nextTick()
        if (!cancelled) area.value?.virtualizer?.scrollToIndex(anchor.index, { align: 'start' })
    })

    defineExpose({
        get viewport() { return area.value?.$el },
        get virtualizer() { return area.value?.virtualizer },
    })
</script>

<template>
    <NuxtScrollArea
        :key="[!!virtualize, external, !!shadow, orientation, lanes].join('-')"
        ref="area" :as="as" :items="items" :orientation="orientation" :shadow="shadow"
        :tabindex="external ? undefined : 0" :virtualize="virtualize" :ui="theme"
        @scroll="emit('scroll', $event)"
    >
        <template #default="scope"><slot v-bind="scope">{{ scope.item }}</slot></template>
    </NuxtScrollArea>
</template>
