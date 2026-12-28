<script setup lang="ts">
    import { cloneVNode, h } from 'vue'
    import { useDisclosure } from '../../../composables/useDisclosure'
    import { resolveTrigger } from '../../internal/trigger/Trigger.utils'
    import recipe from './Collapsible.theme'
    import type { Component, VNode } from 'vue'

    const props = withDefaults(defineProps<{
        as?: string | Component
        open?: boolean
        defaultOpen?: boolean
        disabled?: boolean
        unmountOnHide?: boolean
        contentId?: string
        layoutId?: string
        heading?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
        labelledBy?: string
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
    }>(), { as: 'div', open: undefined, unmountOnHide: true })
    const emit = defineEmits<{ 'update:open': [open: boolean] }>()
    const slots = defineSlots<{
        default?: (scope: { open: boolean }) => VNode[]
        content?: () => VNode[]
    }>()

    const id = useId()
    const panel = useTemplateRef<HTMLElement>('panel')
    const state = ref<{ open: boolean }>({ open: !!props.defaultOpen })
    const expanded = computed<boolean>(() => props.open ?? state.value.open)
    const body = useTemplateRef<HTMLElement>('body')
    const motion = useDisclosure(panel, body, () => expanded.value, () => props.layoutId)

    const methods = {
        toggle(event: MouseEvent) {
            if (props.disabled || event.defaultPrevented) return
            const next = !expanded.value
            if (props.open === undefined) state.value.open = next
            emit('update:open', next)
        },
        createTrigger() {
            const trigger = resolveTrigger(slots.default?.({ open: expanded.value }))
            if (!trigger) return
            const control = cloneVNode(trigger, {
                'aria-controls': props.contentId ?? id,
                'aria-expanded': expanded.value,
                'data-state': status.value,
                ...(trigger.type === 'button' && !trigger.props?.type && { type: 'button' }),
                ...(props.disabled && { disabled: true, 'aria-disabled': true }),
                onClick: methods.toggle,
            })
            return props.heading ? h(props.heading, { class: props.theme?.header, 'data-slot': 'header' }, [control]) : control
        },
    }

    const styles = computed<ReturnType<typeof recipe>>(() => recipe({ open: expanded.value }))
    const status = computed<'open' | 'closed'>(() => expanded.value ? 'open' : 'closed')
</script>

<template>
    <component :is="as" data-slot="root" :data-state="status" :data-disabled="disabled || undefined" :class="styles.root({ class: theme?.root })">
        <component :is="methods.createTrigger()" v-if="$slots.default" />
        <div
            :id="contentId ?? id"
            ref="panel"
            :role="labelledBy ? 'region' : undefined"
            :aria-labelledby="labelledBy"
            :hidden="!expanded && !motion.retained"
            :inert="!expanded"
            :aria-hidden="!expanded"
            :data-state="status"
            :class="styles.panel({ class: theme?.panel })"
        >
            <div v-if="expanded || motion.retained || !unmountOnHide" data-slot="content" :data-state="status" :class="styles.content({ class: theme?.content })">
                <div ref="body" class="flow-root"><slot name="content" /></div>
            </div>
        </div>
    </component>
</template>
