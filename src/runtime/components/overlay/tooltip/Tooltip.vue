<script setup lang="ts">
    import { pick } from '@nuxt/ui/utils'
    import { normalizeClass } from 'vue'
    import KeySequence from '../../internal/key-sequence/KeySequence.vue'
    import { POPOVER_KEYS } from '../popover/Popover.utils'
    import UIPopover from '../popover/Popover.vue'
    import recipe from './Tooltip.theme'
    import type globalTheme from '../../../ui.theme'
    import type { Kbd } from '../../element/kbd/Kbd.types'
    import type { Popover } from '../popover/Popover.types'
    import type { TooltipProps, TooltipSlots } from '@nuxt/ui'

    const props = withDefaults(defineProps<Popover.Props & {
        color?: keyof typeof globalTheme.variants.color
        content?: TooltipProps['content']
        theme?: TooltipProps['ui']
        delayDuration?: number
        kbds?: (string | Kbd.Props)[]
        disabled?: boolean
        disableHoverableContent?: boolean
        disableClosingTrigger?: boolean
        ignoreNonKeyboardFocus?: boolean
    }>(), { open: undefined, arrow: undefined, portal: true, dismissible: true, ignoreNonKeyboardFocus: undefined })
    const emit = defineEmits<{ 'after:leave': [], 'update:open': [open: boolean], 'close:prevent': [] }>()
    defineSlots<TooltipSlots>()
</script>

<template>
    <UIPopover
        kind="tooltip"
        v-bind="pick(props, POPOVER_KEYS)"
        :theme="{ ...theme, content: normalizeClass([recipe.slots.content, 'fixed! z-50 text-sm', theme?.content]) }"
        :content="content"
        :color="color"
        :tooltip="{ delayDuration, disabled, disableHoverableContent, disableClosingTrigger, ignoreNonKeyboardFocus }"
        @update:open="emit('update:open', $event)"
        @after:leave="emit('after:leave')"
        @close:prevent="emit('close:prevent')"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name as keyof TooltipSlots" v-bind="scope" />
        </template>
        <template v-if="(text || kbds?.length) && !$slots.content" #content>
            <span v-if="text" data-slot="text" :class="normalizeClass([recipe.slots.text, theme?.text])">{{ text }}</span>
            <span v-if="kbds?.length" data-slot="kbds" class="flex items-center gap-1" :class="normalizeClass(theme?.kbds)">
                <KeySequence :keys="kbds" />
            </span>
        </template>
    </UIPopover>
</template>
