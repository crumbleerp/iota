<script setup lang="ts" generic="Name extends UI.Icon.Name, Separator extends UI.Icon.Name = UI.Icon.Name">
    import { omit, pick } from '@nuxt/ui/utils'
    import { resolveIcons } from '../../../composables/useControlIcons'
    import { useFormModel } from '../../../composables/useFormModel'
    import UIField from '../../form/field/Field.vue'
    import ControlContent from '../control-content/ControlContent.vue'
    import FieldCaret from '../field-caret/FieldCaret.vue'
    import type { Control } from '../control-content/ControlContent.types'
    import type { InputDateProps, InputProps, InputTimeProps } from '@nuxt/ui'
    import type { Component } from 'vue'

    defineOptions({ inheritAttrs: false })
    const props = withDefaults(defineProps<Control.Icons<Name> & Control.Accessories & Control.Affixes & {
        control: Component
        name?: string
        multiline?: boolean
        leading?: boolean
        trailing?: boolean
        loading?: boolean
        disabled?: boolean
        separatorIcon?: UI.Icon.Item<Separator>
        theme?: InputProps['ui'] | InputDateProps['ui'] | InputTimeProps['ui']
    }>(), { trailing: undefined })

    const binding = useFormModel(() => props.name)
    const instance = useTemplateRef<{ $el: HTMLElement, textareaRef?: HTMLTextAreaElement, autoResize?: () => void }>('instance')

    const separator = computed<UI.Icon.Groups['leading']>(() => resolveIcons(props.separatorIcon).leading)

    defineExpose({ control: instance })
</script>

<template>
    <UIField :multiline="multiline" :prefix="prefix" :suffix="suffix"
             v-bind="pick($attrs, ['id', 'class', 'size', 'variant', 'color', 'highlight'])"
             :name="name" :disabled="disabled" :loading="loading" :trailing="trailing" :leading="leading"
             :icon="icon" :leading-icon="leadingIcon" :trailing-icon="trailingIcon" :loading-icon="loadingIcon"
             :avatar="avatar" :badge="badge" :chip="chip" :kbds="kbds"
             :theme="multiline ? theme : { ...theme, root: theme?.base }"
    >
        <template #editor="{ attrs, focused, events }">
            <component
                :is="control" ref="instance" v-on="events"
                v-bind="{ ...binding, ...omit($attrs, ['class']), ...attrs }"
                :ui="multiline ? { ...theme, root: 'contents' } : { ...theme, base: undefined }"
            >
                <template v-if="$slots.separator || separator.length" #separator="scope">
                    <slot name="separator" v-bind="scope">
                        <ControlContent v-if="separator.length" embedded :items="separator" :icon-class="scope.ui.separatorIcon({ class: theme && 'separatorIcon' in theme ? theme.separatorIcon : undefined })" />
                    </slot>
                </template>
                <template v-if="multiline || $slots.default" #default="scope">
                    <FieldCaret v-if="focused && instance?.textareaRef" :field="instance.textareaRef" />
                    <slot v-bind="scope" />
                </template>
            </component>
        </template>
        <template v-if="$slots.leading" #leading="scope"><slot name="leading" v-bind="scope" /></template>
        <template v-if="$slots.trailing" #trailing="scope"><slot name="trailing" v-bind="scope" /></template>
    </UIField>
</template>
