<script setup lang="ts" generic="Name extends UI.Icon.Name">
    import Link from '@nuxt/ui/components/Link.vue'
    import { useFieldGroup } from '@nuxt/ui/composables/useFieldGroup'
    import { omit, pick } from '@nuxt/ui/utils'
    import { pickLinkProps } from '@nuxt/ui/utils/link'
    import { h, type FunctionalComponent } from 'vue'
    import { pressControl, resolveIcons, useControlIcons } from '../../../composables/useControlIcons'
    import { useIndicator } from '../../../composables/useIndicator'
    import { resolvePress } from '../../../composables/useMotion'
    import UICheckbox from '../../form/checkbox/Checkbox.vue'
    import ColorfulRipple from '../../internal/colorful-ripple/ColorfulRipple.vue'
    import ControlContent from '../../internal/control-content/ControlContent.vue'
    import ControlExtras from '../../internal/control-content/ControlExtras.vue'
    import Loader from '../../internal/loader/Loader.vue'
    import { renderHint } from '../../overlay/tooltip/Tooltip.utils'
    import { BUTTON_HOVER } from './Button.const'
    import recipe from './Button.theme'
    import type { Control } from '../../internal/control-content/ControlContent.types'
    import type { Hint } from '../../overlay/tooltip/Tooltip.types'
    import type { ButtonProps, LinkProps } from '@nuxt/ui'

    defineOptions({ name: 'UIButton', inheritAttrs: false })

    const props = withDefaults(defineProps<Control.Icons<Name> & Control.Accessories & Hint & {
        as?: LinkProps['as']
        to?: LinkProps['to']
        href?: LinkProps['href']
        target?: LinkProps['target']
        rel?: LinkProps['rel']
        external?: boolean
        noRel?: boolean
        replace?: boolean
        prefetch?: boolean
        noPrefetch?: boolean
        prefetchOn?: LinkProps['prefetchOn']
        prefetchedClass?: string
        trailingSlash?: LinkProps['trailingSlash']
        viewTransition?: boolean
        locale?: boolean | string
        exact?: boolean
        exactHash?: boolean
        exactQuery?: LinkProps['exactQuery']
        exactActiveClass?: string
        ariaCurrentValue?: LinkProps['ariaCurrentValue']
        active?: boolean
        activeClass?: string
        inactiveClass?: string
        activeIcon?: Control.Icons<Name>['icon']
        activeColor?: keyof typeof recipe.variants.color
        activeVariant?: keyof typeof recipe.variants.variant
        variant?: keyof typeof recipe.variants.variant
        checkbox?: boolean
        sharedIndicator?: boolean
        square?: boolean
        block?: boolean
        leading?: boolean
        trailing?: boolean
        onClick?: ButtonProps['onClick']
        label?: string
        type?: 'button' | 'submit' | 'reset'
        color?: keyof typeof recipe.variants.color
        size?: keyof typeof recipe.variants.size
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
        disabled?: boolean
        /** Use auto to track the promise returned by the click handler. */
        loading?: boolean | 'auto'
    }>(), { active: undefined, locale: undefined, prefetch: undefined, square: undefined, trailing: undefined })

    const checked = defineModel<boolean>('checked', { default: false })

    const attrs = useAttrs()
    const id = useId()
    const slots = useSlots()
    const { icons, loadingIcon: spinner } = useControlIcons<Name>(props)
    const group = useFieldGroup<ButtonProps>(props)
    const indicator = useIndicator()
    const fill = useTemplateRef<HTMLSpanElement>('fill')
    const hover = useTemplateRef<HTMLSpanElement>('hover')
    const content = useTemplateRef<HTMLSpanElement>('content')
    const ripple = useTemplateRef<InstanceType<typeof ColorfulRipple>>('ripple')

    const state = ref<{ pending?: boolean }>({})
    let point: { x: number, y: number } | undefined

    const Surface: FunctionalComponent = (_, { slots }) => {
        const action = renderHint(props.tooltip, props.label ?? String(attrs['aria-label'] ?? ''), () => slots.default?.() ?? [])
        if (!props.checkbox && !slots.action) return action
        return h('span', { ...pick(attrs, BUTTON_HOVER), class: styles.value.surface({ class: props.theme?.surface }) }, [slots.checkbox?.(), action, slots.action?.()])
    }

    const methods = {
        async paint() {
            const target = fill.value?.parentElement
            if (!target) return
            const previous = getComputedStyle(target).backgroundColor
            const origin = point
            await nextTick()
            if (fill.value) indicator.paint(fill.value, previous, origin)
        },
        reveal() {
            if (!props.sharedIndicator && !busy.value && content.value) indicator.reveal(content.value)
        },
        enter(event: Event) {
            const target = hover.value?.parentElement
            if (!target || (event instanceof PointerEvent && event.pointerType === 'touch')) return
            if (event.type === 'focus' && !target.matches(':focus-visible')) return
            indicator.follow(hover.value, target, false, event)
        },
        leave(event: Event) {
            const target = hover.value?.parentElement
            if (target?.matches(event.type === 'blur' ? ':hover' : ':focus-visible')) return
            indicator.hide(hover.value)
        },
        async press(event: MouseEvent) {
            if (props.disabled || busy.value) {
                event.preventDefault()
                event.stopImmediatePropagation()
                return
            }
            const action = event.target instanceof Element && event.target.closest('button, a, [role="button"]')
            if (action && content.value?.contains(action)) return
            const target = fill.value?.parentElement
            if (target) point = resolvePress(target.getBoundingClientRect(), event)
            if (props.onClick && props.loading === 'auto') state.value.pending = true
            try {
                await pressControl(event, ripple.value, content.value, props.onClick)
            } finally {
                point = undefined
                state.value.pending = undefined
            }
        },
    }

    const selectedIcons = computed<UI.Icon.Groups>(() => props.activeIcon ? resolveIcons(props.activeIcon) : icons.value)
    const busy = computed<boolean>(() => props.loading === true || (props.loading === 'auto' && !!state.value.pending))
    const styles = computed<ReturnType<typeof recipe>>(() => recipe({
        color: props.color,
        variant: props.variant,
        size: group.size.value,
        fieldGroup: group.orientation.value,
        block: props.block,
        sharedIndicator: props.sharedIndicator,
        checkbox: props.checkbox,
        square: props.square ?? (props.badge === undefined && !props.kbds?.length && !props.avatar && !props.checkbox && !props.label && !slots.default && !slots.leading && !slots.trailing && icons.value.leading.length + icons.value.trailing.length === 1),
        disabled: !!props.disabled && !busy.value,
        loading: busy.value,
    }))

    watch([() => props.active, () => props.color, () => props.variant, () => props.activeColor, () => props.activeVariant], methods.paint)
    // A new pose of the same glyph is animated by Icon itself.
    const iconKey = computed<string>(() => {
        const group = props.active && props.activeIcon ? selectedIcons.value : icons.value
        return [group.leading, group.trailing].map(items => items.map(item => item.name).join(',')).join('|')
    })
    watch([() => props.label, iconKey], methods.reveal, { flush: 'post' })
</script>

<template>
    <Surface>
        <template v-if="checkbox" #checkbox>
            <UICheckbox
                v-model="checked" as="span"
                :aria-labelledby="String($attrs.id ?? id)"
                :disabled="disabled || busy" :size="group.size.value ?? 'md'"
                :class="styles.checkbox({ class: theme?.checkbox })"
            />
        </template>
        <template v-if="$slots.action" #action><slot name="action" /></template>
        <Link
            v-bind="{ ...pickLinkProps({ ...props, onClick: undefined }), ...(checkbox || $slots.action ? omit($attrs, BUTTON_HOVER) : $attrs) }"
            :id="checkbox ? String($attrs.id ?? id) : $attrs.id"
            v-slot="{ active: selected }"
            raw
            :data-slot="$attrs['data-slot'] ?? 'base'"
            :disabled="disabled || busy"
            :aria-disabled="disabled || busy || undefined"
            :aria-busy="busy || undefined"
            :inactive-class="styles.base({ class: [inactiveClass, theme?.base] })"
            :active-class="styles.base({ color: activeColor ?? color, variant: activeVariant ?? variant, class: [activeClass, theme?.base] })"
            @pointerenter="methods.enter" @pointerleave="methods.leave"
            @focus="methods.enter" @blur="methods.leave"
            @click="methods.press"
        >
            <span v-if="!sharedIndicator" ref="fill" aria-hidden="true" :class="styles.fill({ class: theme?.fill })" />
            <span
                v-if="!sharedIndicator && !disabled && !busy && ['ghost', 'outline'].includes((selected ? activeVariant : undefined) ?? variant ?? 'solid')"
                ref="hover" aria-hidden="true" :class="styles.hover({ class: theme?.hover })"
            />
            <ColorfulRipple
                ref="ripple"
                :color="selected ? activeColor ?? color : color"
                :variant="selected ? activeVariant ?? variant : variant"
                :theme="{ ripple: theme?.ripple }"
            />
            <span ref="content" data-slot="label" :class="styles.label({ class: theme?.label })">
                <slot name="leading" :ui="styles" :active="selected" :icons="selected ? selectedIcons.leading : icons.leading">
                    <ControlContent
                        embedded
                        :items="selected ? selectedIcons.leading : icons.leading"
                        :chip="chip"
                        :avatar="avatar"
                        :avatar-class="styles.leadingAvatar({ class: theme?.leadingAvatar })"
                        slot-name="leadingIcon"
                        :icon-class="styles.leadingIcon({ class: [styles.icon(), theme?.icon, theme?.leadingIcon] })"
                    />
                </slot>
                <slot :ui="styles" :active="selected">{{ label }}</slot>
                <ControlExtras embedded :badge="badge" :kbds="kbds" :keys-class="styles.kbds({ class: theme?.kbds })" />
                <slot name="trailing" :ui="styles" :active="selected" :icons="selected ? selectedIcons.trailing : icons.trailing">
                    <ControlContent
                        embedded
                        :items="selected ? selectedIcons.trailing : icons.trailing"
                        slot-name="trailingIcon"
                        :icon-class="styles.trailingIcon({ class: [styles.icon(), theme?.icon, theme?.trailingIcon] })"
                    />
                </slot>
            </span>
            <span :class="styles.loader({ class: theme?.loader })" aria-hidden="true">
                <Loader :icon="spinner" :class="styles.spinner({ class: theme?.spinner })" />
            </span>
        </Link>
    </Surface>
</template>
