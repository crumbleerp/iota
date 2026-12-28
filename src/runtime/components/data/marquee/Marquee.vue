<script setup lang="ts">
    import marquee from './Marquee.theme'
    import type { MarqueeProps, MarqueeSlots } from '@nuxt/ui'

    const props = withDefaults(defineProps<{
        as?: MarqueeProps['as']
        orientation?: MarqueeProps['orientation']
        pauseOnHover?: boolean
        paused?: boolean
        reverse?: boolean
        repeat?: number
        overlay?: boolean
        theme?: MarqueeProps['ui']
    }>(), { as: 'div', orientation: 'horizontal', repeat: 4, overlay: true })
    defineSlots<MarqueeSlots>()

    const ui = computed<ReturnType<typeof marquee>>(() => marquee({
        orientation: props.orientation,
        pauseOnHover: props.pauseOnHover,
        reverse: props.reverse,
        overlay: props.overlay,
    }))
</script>

<template>
    <component :is="as" data-slot="root"
               :data-orientation="orientation"
               :data-reverse="reverse || undefined"
               :data-paused="paused || undefined"
               :data-pause-on-hover="pauseOnHover || undefined"
               :class="ui.root({ class: theme?.root })">
        <div
            v-for="index in repeat"
            :key="index"
            data-slot="content"
            :aria-hidden="index > 1 || undefined"
            :class="ui.content({ class: theme?.content })"
        >
            <slot />
        </div>
    </component>
</template>
