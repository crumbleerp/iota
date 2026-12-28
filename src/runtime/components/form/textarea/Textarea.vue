<script setup lang="ts" generic="Name extends UI.Icon.Name, T extends string | number | null, Mod extends ModelModifiers">
    import Textarea from '@nuxt/ui/components/Textarea.vue'
    import UIIcon from '../../element/icon/Icon.vue'
    import TextControl from '../../internal/text-control/TextControl.vue'
    import type { Control } from '../../internal/control-content/ControlContent.types'
    import type { TextareaEmits, TextareaProps, TextareaSlots, ModelModifiers } from '@nuxt/ui'

    defineProps<Control.Icons<Name> & Control.Accessories & Control.Affixes & {
        name?: string
        autoresize?: boolean
        size?: TextareaProps['size']
        theme?: TextareaProps['ui']
    } & /* @vue-ignore */ Omit<TextareaProps<T, Mod>, 'size' | 'ui' | 'avatar' | 'icon' | 'leadingIcon' | 'trailingIcon' | 'loadingIcon'> & /* @vue-ignore */ {
        'onUpdate:modelValue'?: (value: TextareaEmits<T, Mod>['update:modelValue'][0]) => void
    }>()

    defineSlots<TextareaSlots>()
    const field = useTemplateRef<{ control?: { textareaRef?: HTMLTextAreaElement, autoResize: () => void } }>('field')

    defineExpose({
        textareaRef: computed<HTMLTextAreaElement | undefined>(() => field.value?.control?.textareaRef),
        autoResize: computed<(() => void) | undefined>(() => field.value?.control?.autoResize),
    })
</script>

<template>
    <TextControl :name="name" :prefix="prefix" :suffix="suffix" multiline
                 ref="field"
                 :control="Textarea"
                 :size="size"
                 :class="['textarea-grid items-start', !autoresize && 'pe-0 pb-0']"
                 :autoresize="autoresize"
                 :avatar="avatar"
                 :badge="badge"
                 :kbds="kbds"
                 :chip="chip"
                 :icon="icon"
                 :leading-icon="leadingIcon"
                 :trailing-icon="trailingIcon"
                 :loading-icon="loadingIcon"
                 :theme="theme"
    >
        <template #default="scope">
            <slot v-bind="scope" />
            <UIIcon
                v-if="!autoresize"
                data-slot="resize"
                name="chevron-right"
                :size="12"
                class="pointer-events-none absolute end-1 bottom-1 rotate-45 text-current rtl:rotate-135"
            />
        </template>
        <template v-if="$slots.leading" #leading="scope">
            <slot name="leading" v-bind="scope" />
        </template>
        <template v-if="$slots.trailing" #trailing="scope">
            <slot name="trailing" v-bind="scope" />
        </template>
    </TextControl>
</template>
