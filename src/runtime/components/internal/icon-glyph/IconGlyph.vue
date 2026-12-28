<script setup lang="ts">
    import NuxtIcon from '@nuxt/ui/components/Icon.vue'
    import { Animator, type Handle } from '@xlsft/animator/vue'
    import type { Definition } from '@xlsft/animator'
    import UI_ICONS from '#build/ui/motion'

    const props = defineProps<{
        name: UI.Icon.Name
        label?: string
        size?: string | number
        state?: string
        active?: boolean
        speed?: number
        delay?: number
        loop?: boolean
    }>()

    const player = useTemplateRef<Handle>('player')

    const methods = {
        async play() {
            await player.value?.play()
        },
    }

    const qualified = computed<string>(() => props.name.includes(':') ? props.name : `vadivam:${props.name}`)
    const definition = computed<Definition | undefined>(() => {
        if (!qualified.value.startsWith('vadivam:')) return undefined
        const name = qualified.value.slice('vadivam:'.length)
        return Object.hasOwn(UI_ICONS, name) ? UI_ICONS[name] : undefined
    })

    defineExpose(methods)
</script>

<template>
    <NuxtIcon
        v-if="!definition"
        :role="label ? 'img' : undefined"
        :aria-label="label"
        :aria-hidden="!label"
        :name="qualified"
        :size="size"
    />
    <Animator
        v-else
        :role="label ? 'img' : undefined"
        :aria-label="label"
        :aria-hidden="!label"
        :key="qualified"
        ref="player"
        data-ui-motion
        :icon="definition"
        :state="state"
        :active="active"
        :size="size"
        :loop="loop"
        :delay="delay"
        :speed="speed"
        @ui-play="methods.play"
    />
</template>
