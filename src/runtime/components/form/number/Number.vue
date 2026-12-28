<script setup lang="ts" generic="Name extends UI.Icon.Name = UI.Icon.Name">
    import { NumberParser } from '@internationalized/number'
    import InputNumber from '@nuxt/ui/components/InputNumber.vue'
    import { useFormField } from '@nuxt/ui/composables/useFormField'
    import { useLocale } from '@nuxt/ui/composables/useLocale'
    import { omit } from '@nuxt/ui/utils'
    import { useDateLocale } from '../../../composables/useDateLocale'
    import { useFieldValue } from '../../../composables/useFormModel'
    import UIButton from '../../element/button/Button.vue'
    import FieldCaret from '../../internal/field-caret/FieldCaret.vue'
    import UIField from '../field/Field.vue'
    import { NUMBER_ACTIONS } from './Number.const'
    import recipe from './Number.theme'
    import type { Control } from '../../internal/control-content/ControlContent.types'
    import type { InputNumberProps, InputNumberSlots, InputSlots } from '@nuxt/ui'

    defineOptions({ inheritAttrs: false })
    const props = withDefaults(defineProps<Control.Icons<Name> & Control.Accessories & Control.Affixes & {
        id?: string
        name?: string
        defaultValue?: number
        size?: InputNumberProps['size']
        variant?: InputNumberProps['variant']
        color?: InputNumberProps['color']
        orientation?: InputNumberProps['orientation']
        locale?: string
        min?: number
        max?: number
        allowInvalid?: boolean
        formatOptions?: InputNumberProps['formatOptions']
        disabled?: boolean
        loading?: boolean
        highlight?: boolean
        fixed?: boolean
        increment?: boolean | Partial<Parameters<typeof UIButton<Name>>[0]>
        decrement?: boolean | Partial<Parameters<typeof UIButton<Name>>[0]>
        incrementIcon?: UI.Icon.Item<Name>
        decrementIcon?: UI.Icon.Item<Name>
        incrementDisabled?: boolean
        decrementDisabled?: boolean
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
    } & /* @vue-ignore */ Omit<InputNumberProps, 'ui' | 'increment' | 'decrement' | 'incrementIcon' | 'decrementIcon' | 'modelValue'>>(), {
        increment: false, decrement: false, orientation: 'horizontal',
    })

    const local = defineModel<number>()
    const emit = defineEmits<{ change: [event: Event], focus: [event: FocusEvent], blur: [event: FocusEvent] }>()
    defineSlots<InputNumberSlots & Pick<InputSlots, 'leading' | 'trailing'>>()
    const form = useFormField<InputNumberProps>(props)
    const value = useFieldValue(() => form.name.value, local)
    const language = useDateLocale()
    const locale = computed<string>(() => props.locale ?? language.value)
    const parser = computed<NumberParser>(() => new NumberParser(locale.value, props.formatOptions))
    const formatter = computed<Intl.NumberFormat>(() => new Intl.NumberFormat(locale.value, props.formatOptions))
    const { t } = useLocale()
    const editor = useTemplateRef<{ inputRef?: HTMLInputElement }>('editor')
    const ui = computed<ReturnType<typeof recipe>>(() => recipe({ size: form.size.value, orientation: props.increment || props.decrement ? props.orientation : undefined }))

    const methods = {
        limit(event: Event) {
            if (props.allowInvalid || (props.min === undefined && props.max === undefined)) return
            if (!(event.target instanceof HTMLInputElement) || (event instanceof InputEvent && event.isComposing)) return
            const field = event.target
            const parsed = parser.value.parse(field.value)
            if (Number.isNaN(parsed)) return
            const min = props.min ?? -Infinity
            const max = props.max ?? Infinity
            const bounded = Math.min(max, Math.max(min, parsed))
            if (bounded === parsed) return
            const draft = field.value
            let next = bounded
            // Preserve a typed prefix when the minimum itself needs several digits.
            if (event instanceof InputEvent && event.inputType === 'insertText' && event.data?.length === 1
                && parsed !== 0 && Math.sign(parsed) === Math.sign(bounded) && Math.abs(parsed) < Math.abs(bounded)) {
                const scale = 10 ** Math.ceil(Math.log10(Math.abs(bounded / parsed)))
                const candidate = parsed * scale
                if (candidate >= min && candidate <= max) next = candidate
            }
            field.value = formatter.value.format(next)
            const start = field.value.startsWith(draft) ? draft.length : 0
            field.setSelectionRange(start, field.value.length)
        },
        isDisabled(action: typeof NUMBER_ACTIONS[number]) {
            const button = props[action]
            if (props[`${action}Disabled`]) return true
            return typeof button === 'object' && (button.disabled === true || button.loading === true)
        },
        resolveIcon(action: typeof NUMBER_ACTIONS[number]): UI.Icon.Item<UI.Icon.Name> {
            const icon = props[`${action}Icon`]
            if (icon) return icon
            if (props.orientation === 'horizontal') return action === 'increment' ? 'plus' : 'minus'
            return { name: 'chevron', state: action === 'increment' ? 'up' : 'down' }
        },
        focus(event: FocusEvent) {
            form.emitFormFocus()
            emit('focus', event)
        },
        blur(event: FocusEvent) {
            form.emitFormBlur()
            emit('blur', event)
        },
        change(event: Event) {
            form.emitFormChange()
            form.emitFormInput()
            emit('change', event)
        },
    }
    defineExpose({ inputRef: computed<HTMLInputElement | undefined>(() => editor.value?.inputRef) })
</script>

<template>
    <UIField :prefix="prefix" :suffix="suffix"
             :id="form.id.value" :name="form.name.value" :size="form.size.value" :color="form.color.value"
             :highlight="form.highlight.value" :variant="variant" :fixed="fixed" :disabled="form.disabled.value || loading"
             :icon="icon" :leading-icon="leadingIcon" :trailing-icon="trailingIcon" :loading="loading" :loading-icon="loadingIcon"
             :chip="chip" :avatar="avatar" :kbds="kbds" :badge="badge" :class="$attrs.class"
             :theme="{ root: ui.root({ class: theme?.root }), base: ui.base({ class: theme?.base }) }"
    >
        <template #editor="{ attrs, base, focused }">
            <InputNumber
                ref="editor" v-bind="{ ...omit($attrs, ['class']), ...attrs, ...form.ariaAttrs.value }"
                :model-value="value" :default-value="defaultValue" :locale="locale" :orientation="orientation"
                :min="min" :max="max" :format-options="formatOptions" :allow-invalid="allowInvalid"
                @input.capture="methods.limit" @compositionend="methods.limit"
                :increment="!!increment" :decrement="!!decrement"
                :increment-disabled="methods.isDisabled('increment')" :decrement-disabled="methods.isDisabled('decrement')"
                :aria-busy="loading || undefined"
                :ui="{
                    root: () => ui.editor({ class: theme?.editor }),
                    base: () => base,
                    increment: () => ui.increment({ class: theme?.increment }),
                    decrement: () => ui.decrement({ class: theme?.decrement }),
                }"
                @update:model-value="value = $event ?? undefined" @focus="methods.focus" @blur="methods.blur" @change="methods.change"
            >
                <template v-for="action in NUMBER_ACTIONS" :key="action" #[action]>
                    <slot :name="action">
                        <UIButton
                            type="button" variant="ghost" :color="form.color.value ?? 'neutral'" :size="form.size.value"
                            :aria-label="t(action === 'increment' ? 'inputNumber.increment' : 'inputNumber.decrement')"
                            :icon="methods.resolveIcon(action)" :theme="{ base: ui.button({ class: theme?.button }) }"
                            v-bind="typeof props[action] === 'object' ? props[action] : {}"
                        />
                    </slot>
                </template>
            </InputNumber>
            <FieldCaret v-if="focused && editor?.inputRef" :field="editor.inputRef" />
        </template>
        <template v-if="$slots.leading" #leading="scope"><slot name="leading" v-bind="scope" /></template>
        <template v-if="$slots.trailing" #trailing="scope"><slot name="trailing" v-bind="scope" /></template>
    </UIField>
</template>
