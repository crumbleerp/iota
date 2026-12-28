<script lang="ts">
    export { FIELD_TYPES } from './Field.const'
</script>

<script setup lang="ts" generic="Name extends UI.Icon.Name, T extends InputValue, Mod extends ModelModifiers">
    import { useFieldGroup } from '@nuxt/ui/composables/useFieldGroup'
    import { useFormField } from '@nuxt/ui/composables/useFormField'
    import { isEmpty, looseToNumber, omit } from '@nuxt/ui/utils'
    import { tv } from '@nuxt/ui/utils/tv'
    import { useControlIcons } from '../../../composables/useControlIcons'
    import { useFieldValue } from '../../../composables/useFormModel'
    import ControlContent from '../../internal/control-content/ControlContent.vue'
    import ControlExtras from '../../internal/control-content/ControlExtras.vue'
    import FieldCaret from '../../internal/field-caret/FieldCaret.vue'
    import FieldAffix from '../../internal/field-surface/FieldAffix.vue'
    import FieldSurface from '../../internal/field-surface/FieldSurface.vue'
    import { FIELD_TYPES } from './Field.const'
    import type { Control } from '../../internal/control-content/ControlContent.types'
    import type { InputEmits, InputProps, InputSlots, InputValue, ModelModifiers } from '@nuxt/ui'
    import recipe from '#build/ui/input'

    defineOptions({ inheritAttrs: false })
    const props = withDefaults(defineProps<Control.Icons<Name> & Control.Accessories & Control.Affixes & {
        id?: string
        name?: string
        size?: InputProps['size']
        variant?: InputProps['variant']
        color?: InputProps['color']
        defaultValue?: InputProps<T, Mod>['defaultValue']
        modelModifiers?: Mod
        disabled?: boolean
        highlight?: boolean
        loading?: boolean
        leading?: boolean
        trailing?: boolean
        fixed?: boolean
        multiline?: boolean
        autofocus?: boolean
        autofocusDelay?: number
        type?: typeof FIELD_TYPES[number]
        /** Set the search pose or disable the built-in magnifier. */
        search?: boolean | UI.Icon.State<'search'> | { state?: UI.Icon.State<'search'>, speed?: number }
        theme?: InputProps['ui']
    } & /* @vue-ignore */ Omit<InputProps<T, Mod>, 'type' | 'ui' | 'avatar' | 'icon' | 'leadingIcon' | 'trailingIcon' | 'loadingIcon'> & /* @vue-ignore */ {
        'onUpdate:modelValue'?: (value: InputEmits<T, Mod>['update:modelValue'][0]) => void
    }>(), { search: undefined, trailing: undefined })

    const model = defineModel<InputEmits<T, Mod>['update:modelValue'][0]>({ default: options => options.defaultValue! })
    const emit = defineEmits<{ change: [event: Event], blur: [event: FocusEvent], focus: [event: FocusEvent] }>()
    defineSlots<InputSlots & {
        editor?(scope: { attrs: Record<string, unknown>, focused: boolean, base: string, events: Record<string, () => void> }): unknown
    }>()
    const form = useFormField<InputProps>(props, { deferInputValidation: true })
    const content = useFieldValue(() => form.name.value, model)
    const group = useFieldGroup<InputProps>(props)
    const config = useAppConfig()
    const input = useTemplateRef<HTMLInputElement>('input')
    const state = ref<{ visible?: boolean, focused?: boolean, pressing?: boolean }>({})
    let timer: ReturnType<typeof setTimeout> | undefined

    const methods = {
        activate(event: MouseEvent) {
            if (!(event.target instanceof Element) || event.target.closest('button, a, input, textarea, [data-segment]')) return
            if (!(event.currentTarget instanceof HTMLElement)) return
            const editor = input.value ?? event.currentTarget.querySelector<HTMLElement>('input:not([type=hidden]):not([aria-hidden=true]), textarea, [data-segment][tabindex]')
            state.value.pressing = true
            editor?.focus()
            state.value.pressing = undefined
        },
        enter(event: FocusEvent) {
            state.value.focused = event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement || undefined
            // A step button can focus its editor before the click plays the button icon.
            if (state.value.pressing || event.target instanceof Element && event.target.closest('button, a, [role="button"]')) return
            if (event.currentTarget instanceof HTMLElement && !event.currentTarget.contains(event.relatedTarget as Node | null)) play(event.currentTarget)
        },
        focus(event: FocusEvent) {
            form.emitFormFocus()
            emit('focus', event)
        },
        blur(event: FocusEvent) {
            form.emitFormBlur()
            emit('blur', event)
        },
        update() {
            if (!input.value) return
            let value: string | number | null | undefined = input.value.value
            if (props.modelModifiers?.trim) value = value.trim()
            if (props.modelModifiers?.number) value = looseToNumber(value)
            if (props.modelModifiers?.nullable && isEmpty(value)) value = null
            if (value === '') value = undefined
            content.value = value as InputEmits<T, Mod>['update:modelValue'][0]
            form.emitFormInput()
        },
        change(event: Event) {
            if (props.modelModifiers?.lazy) methods.update()
            if (props.modelModifiers?.trim && input.value) input.value.value = input.value.value.trim()
            form.emitFormChange()
            emit('change', event)
        },
        toggle() {
            state.value.visible = !state.value.visible || undefined
        },
        resolveSearch(): UI.Icon.Item<Name> | undefined {
            if (props.search === false || (!props.search && props.type !== 'search')) return
            if (typeof props.search === 'object') return { name: 'search', ...props.search }
            return { name: 'search', state: typeof props.search === 'string' ? props.search : 'idle' }
        },
        resolveVisibility(): UI.Icon.Item<Name> | undefined {
            if (props.type !== 'password') return
            return {
                name: 'eye',
                speed: 2,
                state: state.value.visible ? 'visible' : 'hidden',
                label: state.value.visible ? 'Hide password' : 'Show password',
                onClick: methods.toggle,
            }
        },
    }

    const { icons, loadingIcon: spinner, play } = useControlIcons<Name>({
        get icon() { return props.icon },
        get leading() { return props.leading },
        get trailing() { return props.trailing },
        get loadingIcon() { return props.loadingIcon },
        get leadingIcon() { return props.leadingIcon ?? (props.icon ? undefined : methods.resolveSearch()) },
        get trailingIcon() { return props.trailingIcon ?? methods.resolveVisibility() },
    })
    const size = computed<InputProps['size']>(() => group.size.value ?? form.size.value)
    const styles = computed(() => {
        const input = config.ui.input
        const base = input.slots.base
        return tv({
            extend: recipe,
            ...input,
            slots: { ...input.slots, base: Array.isArray(base) ? base.filter(value => typeof value === 'string') : base },
        })
    })
    const ui = computed<Parameters<NonNullable<InputSlots['default']>>[0]['ui']>(() => styles.value({
        size: size.value, color: form.color.value, highlight: form.highlight.value, variant: props.variant,
        fixed: props.fixed, fieldGroup: group.orientation.value,
    }))

    watch(() => props.type, () => { state.value.visible = undefined })
    onMounted(() => {
        if (props.autofocus) timer = setTimeout(() => input.value?.focus(), props.autofocusDelay)
    })
    onScopeDispose(() => clearTimeout(timer))
    defineExpose({ inputRef: input })
</script>

<template>
    <FieldSurface
        :size="size" :surface="ui.root({ class: [!multiline && 'py-0', theme?.root, $attrs.class] })"
        @pointerdown.capture="state.pressing = true" @mousedown.capture="state.pressing = true"
        @pointercancel="state.pressing = undefined" @pointerleave="state.pressing = undefined" @click.capture="state.pressing = undefined"
        @click="methods.activate" @focusin="methods.enter" @focusout="state.focused = undefined"
    >
        <template v-if="prefix || $slots.leading || avatar || chip || icons.leading.length || (loading && !trailing)" #leading>
            <span data-slot="leading" :class="ui.leading({ class: theme?.leading })">
                <slot name="leading" :ui="ui">
                    <ControlContent :avatar="avatar" :chip="chip" :items="icons.leading" :loading="loading && !trailing"
                                    :disabled="form.disabled.value || loading" :spinner="spinner" :icon-class="ui.leadingIcon({ class: theme?.leadingIcon })" />
                </slot>
                <FieldAffix side="prefix" :text="prefix" />
            </span>
        </template>
        <slot name="editor" :events="{
            focus: form.emitFormFocus,
            blur: form.emitFormBlur,
            change: form.emitFormChange,
            'update:modelValue': form.emitFormInput,
        }" :base="ui.base({ class: theme?.base })" :focused="!!state.focused" :attrs="{
            ...form.ariaAttrs.value,
            id: form.id.value,
            name: form.name.value,
            disabled: form.disabled.value,
            size,
        }">
            <input
                :id="form.id.value" ref="input" :name="form.name.value" autocomplete="off"
                v-bind="{ ...omit($attrs, ['class', 'as']), ...form.ariaAttrs.value }"
                :type="type && FIELD_TYPES.includes(type) && !(type === 'password' && state.visible) ? type : 'text'"
                :value="content"
                :disabled="form.disabled.value" :aria-busy="loading || undefined"
                data-slot="base" :class="ui.base({ class: theme?.base })"
                @input="!modelModifiers?.lazy && methods.update()" @change="methods.change" @focus="methods.focus" @blur="methods.blur"
            >
            <FieldCaret v-if="state.focused && input" :field="input" />
        </slot>
        <slot :ui="ui" />
        <template v-if="suffix || $slots.trailing || badge !== undefined || kbds?.length || icons.trailing.length || (loading && trailing)" #trailing>
            <span data-slot="trailing" :class="ui.trailing({ class: theme?.trailing })">
                <FieldAffix side="suffix" :text="suffix" />
                <slot name="trailing" :ui="ui">
                    <ControlExtras :badge="badge" :kbds="kbds" />
                    <ControlContent :items="icons.trailing" :loading="loading && trailing" :disabled="form.disabled.value || loading"
                                    :spinner="spinner" :icon-class="ui.trailingIcon({ class: theme?.trailingIcon })" />
                </slot>
            </span>
        </template>
    </FieldSurface>
</template>
