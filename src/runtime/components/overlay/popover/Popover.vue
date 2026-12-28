<script setup lang="ts">
    import { omit } from '@nuxt/ui/utils'
    import { useMorph } from '../../../composables/useMorph'
    import { usePopup } from '../../../composables/usePopup'
    import Anchored from '../../internal/anchored/Anchored.vue'
    import type { Popover } from './Popover.types'
    import type { PopoverProps, PopoverSlots, TooltipProps } from '@nuxt/ui'

    defineOptions({ inheritAttrs: false })
    const props = withDefaults(defineProps<Popover.Props & {
        kind?: 'popover' | 'tooltip' | 'dropdown'
        content?: PopoverProps['content']
        theme?: PopoverProps['ui']
        tooltip?: TooltipProps
        color?: string
        disabled?: boolean
    }>(), {
        kind: 'popover', open: undefined, arrow: undefined, portal: true, dismissible: true,
    })
    const emit = defineEmits<{ 'after:leave': [], 'update:open': [open: boolean], 'close:prevent': [] }>()
    defineSlots<PopoverSlots>()

    const popup = useMorph(props.kind)
    const placement = usePopup(props)
    const anchored = useTemplateRef<InstanceType<typeof Anchored>>('anchored')
    const mode = computed<Popover.Props['mode']>(() => props.mode ?? (props.kind === 'tooltip' ? 'hover' : 'click'))
    defineExpose({
        back: () => anchored.value?.back(false),
        cancelLeave: () => anchored.value?.cancelLeave(),
        leave: () => anchored.value?.leave(),
    })
</script>

<template>
    <Anchored
        ref="anchored"
        v-bind="{ ...$attrs, ...omit(props, ['text']) }"
        :popup="morph ? 'group-' + morph : popup"
        :placement="placement"
        :mode="mode"
        :disabled="tooltip?.disabled || disabled"
        :open-delay="openDelay ?? tooltip?.delayDuration ?? (mode === 'hover' ? 100 : 0)"
        :close-delay="closeDelay ?? (mode === 'hover' ? 90 : 0)"
        :arrow="placement?.['data-centered'] ? false : arrow"
        @update:open="emit('update:open', $event)"
        @close:prevent="emit('close:prevent')"
        @after:leave="emit('after:leave')"
    >
        <template v-if="$slots.default" #default="scope"><slot v-bind="scope" /></template>
        <template v-if="$slots.anchor" #anchor="scope"><slot name="anchor" v-bind="scope" /></template>
        <template #content="scope">
            <slot name="content" v-bind="scope">
                <p v-if="text" class="max-w-xs p-4 text-sm">{{ text }}</p>
            </slot>
        </template>
    </Anchored>
</template>
