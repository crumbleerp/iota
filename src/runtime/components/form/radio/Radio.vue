<script setup lang="ts">
    import { useFormField } from '@nuxt/ui/composables/useFormField'
    import { omit } from '@nuxt/ui/utils'
    import { resolveIconName } from '../../../composables/useControlIcons'
    import { useFieldValue } from '../../../composables/useFormModel'
    import global from '../../../ui.theme'
    import UIIcon from '../../element/icon/Icon.vue'
    import UITitle from '../../element/title/Title.vue'
    import recipe from './Radio.theme'
    import type { Radio } from './Radio.types'
    import type { Slot } from 'vue'

    defineOptions({ inheritAttrs: false })
    const props = withDefaults(defineProps<Radio.Props & {
        value?: Radio.Value
        label?: string
        description?: string
        variant?: 'list' | 'card'
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
    }>(), { value: true, defaultValue: undefined })
    const emit = defineEmits<{ change: [event: Event] }>()
    const model = defineModel<Radio.Value | undefined>({ default: undefined })
    defineSlots<{ label?: Slot<{ checked: boolean }>, description?: Slot<{ checked: boolean }> }>()

    const field = useFormField<Radio.Props>(props)
    const selection = useFieldValue<Radio.Value | undefined>(() => field.name.value, model)
    const glyph = useTemplateRef<{ play: () => void }>('glyph')
    const state = ref<{ initial?: Radio.Value }>({ initial: selection.value === undefined ? props.defaultValue : undefined })

    function select(event: Event) {
        state.value.initial = undefined
        selection.value = props.value
        emit('change', event)
        field.emitFormChange()
        field.emitFormInput()
    }

    const checked = computed<boolean>(() => (selection.value ?? state.value.initial) === props.value)
    const color = computed<keyof typeof global.variants.color>(() => field.color.value ?? global.defaultVariants.color)
    const ui = computed<ReturnType<typeof recipe>>(() => recipe({
        size: field.size.value, disabled: !!field.disabled.value, checked: checked.value, indicator: props.indicator,
        variant: props.indicator === 'hidden' ? 'card' : props.variant,
    }))
</script>

<template>
    <label :class="ui.root({ class: [global.fields.find(item => item.color === color)?.tone, theme?.root, $attrs.class] })">
        <input
            v-bind="{ ...field.ariaAttrs.value, ...omit($attrs, ['class']) }" :id="field.id.value" class="sr-only" type="radio"
            :name="field.name.value" :value="value" :checked="checked" :disabled="field.disabled.value" :required="required"
            @change="select" @click="glyph?.play()" @focus="field.emitFormFocus" @blur="field.emitFormBlur"
        >
        <span v-if="indicator !== 'hidden'" :class="ui.container({ class: theme?.container })" aria-hidden="true">
            <span :class="ui.base({ class: theme?.base })">
                <span :class="ui.dot({ class: [global.variants.color[color].base, theme?.dot] })" />
            </span>
        </span>
        <UIIcon v-if="icon" ref="glyph" :name="resolveIconName(icon)" :class="ui.icon({ class: theme?.icon })" />
        <UITitle
            inline compact size="inherit" :title="label" :description="description"
            :theme="{ root: ui.wrapper({ class: theme?.wrapper }), description: 'text-sm' }"
        >
            <template v-if="$slots.label" #title><slot name="label" :checked="checked" /></template>
            <template v-if="$slots.description" #description><slot name="description" :checked="checked" /></template>
        </UITitle>
    </label>
</template>
