<script setup lang="ts" generic="Name extends UI.Icon.Name, R extends boolean = false">
    import InputTime from '@nuxt/ui/components/InputTime.vue'
    import { useDateLocale } from '../../../composables/useDateLocale'
    import TextControl from '../../internal/text-control/TextControl.vue'
    import type { Control } from '../../internal/control-content/ControlContent.types'
    import type { InputTimeEmits, InputTimeProps, InputTimeSlots, InputSlots } from '@nuxt/ui'
    import type { ComponentPublicInstance } from 'vue'

    defineProps<Control.Icons<Name> & Control.Accessories & Control.Affixes & {
        name?: string
        locale?: string
        separatorIcon?: UI.Icon.Item<UI.Icon.Name>
        theme?: InputTimeProps<R>['ui']
    } & /* @vue-ignore */ Omit<InputTimeProps<R>, 'locale' | 'ui' | 'separatorIcon' | 'avatar' | 'icon' | 'leadingIcon' | 'trailingIcon' | 'loadingIcon'> & /* @vue-ignore */ {
        'aria-label'?: string
        'onUpdate:modelValue'?: (value: InputTimeEmits<R>['update:modelValue'][0]) => void
        'onUpdate:placeholder'?: (value: InputTimeEmits<R>['update:placeholder'][0]) => void
        onFocus?: (event: FocusEvent) => void
        onBlur?: (event: FocusEvent) => void
        onChange?: (event: Event) => void
    }>()

    defineSlots<Omit<InputTimeSlots, 'leading' | 'trailing'> & Pick<InputSlots, 'leading' | 'trailing'>>()
    const language = useDateLocale()
    const field = useTemplateRef<{ control?: { inputsRef?: ComponentPublicInstance[] } }>('field')

    defineExpose({
        inputsRef: computed<ComponentPublicInstance[]>(() => field.value?.control?.inputsRef ?? []),
    })
</script>

<template>
    <TextControl :name="name" :prefix="prefix" :suffix="suffix"
                 ref="field" :control="InputTime" :locale="locale ?? language" :theme="theme" :separator-icon="separatorIcon ?? 'minus'"
                 :avatar="avatar" :badge="badge" :chip="chip" :kbds="kbds"
                 :icon="icon" :leading-icon="leadingIcon" :trailing-icon="trailingIcon" :loading-icon="loadingIcon"
    >
        <template v-if="$slots.separator" #separator="scope"><slot name="separator" v-bind="scope" /></template>
        <template v-if="$slots.leading" #leading="scope"><slot name="leading" v-bind="scope" /></template>
        <template v-if="$slots.trailing" #trailing="scope"><slot name="trailing" v-bind="scope" /></template>
        <template v-if="$slots.default" #default="scope"><slot v-bind="scope" /></template>
    </TextControl>
</template>
