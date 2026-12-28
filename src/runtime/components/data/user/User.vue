<script setup lang="ts" generic="Name extends UI.Icon.Name">
    import { h, type FunctionalComponent } from 'vue'
    import { useControlIcons } from '../../../composables/useControlIcons'
    import UIButton from '../../element/button/Button.vue'
    import UITitle from '../../element/title/Title.vue'
    import ControlContent from '../../internal/control-content/ControlContent.vue'
    import ControlExtras from '../../internal/control-content/ControlExtras.vue'
    import { renderHint } from '../../overlay/tooltip/Tooltip.utils'
    import { USER_TITLES } from './User.const'
    import recipe from './User.theme'
    import type { User } from './User.types'

    defineOptions({ inheritAttrs: false })
    const props = withDefaults(defineProps<User.Props<Name>>(), { variant: 'ghost', size: 'md', orientation: 'horizontal', chip: undefined })
    const slots = defineSlots<User.Slots>()
    const attrs = useAttrs()
    const { icons } = useControlIcons<Name>(props)

    const Surface: FunctionalComponent = (_, { slots }) => {
        if (interactive.value) {
            return h(UIButton<UI.Icon.Name>, {
                ...attrs, variant: props.variant, color: props.color, as: props.as, to: props.to, href: props.href, target: props.target,
                tooltip: props.tooltip === true ? props.name : props.tooltip, onClick: props.onClick,
            }, slots)
        }
        return renderHint(props.tooltip, props.name, text => [h(props.as ?? 'div', {
            ...attrs, tabindex: attrs.tabindex ?? (text ? 0 : undefined),
        }, slots.default?.())])
    }

    const interactive = computed<boolean>(() => !!props.to || !!props.href || !!props.onClick)
    const ui = computed<ReturnType<typeof recipe>>(() => recipe({ interactive: interactive.value, size: props.size, orientation: props.orientation }))
</script>

<template>
    <Surface>
        <span data-slot="root" :data-orientation="orientation" :class="ui.root({ class: theme?.root })">
            <slot name="avatar" :ui="ui">
                <ControlContent
                    embedded :items="icons.leading" :avatar-size="size" :avatar-class="ui.avatar({ class: theme?.avatar })"
                    :avatar="avatar && !Array.isArray(avatar) ? { alt: name, ...avatar, chip: chip ?? avatar.chip } : avatar"
                    :chip="!avatar || Array.isArray(avatar) ? chip : undefined"
                />
            </slot>
            <slot>
                <UITitle
                    inline compact :orientation="orientation === 'horizontal' && ['3xs', '2xs', 'xs'].includes(size) ? 'horizontal' : 'vertical'"
                    :size="USER_TITLES[size]" :title="name" :description="description"
                    :theme="{ root: ui.wrapper({ class: theme?.wrapper }), title: ui.name({ class: theme?.name }), description: ui.description({ class: theme?.description }) }"
                >
                    <template v-if="slots.name" #title><slot name="name" /></template>
                    <template v-if="slots.description" #description><slot name="description" /></template>
                </UITitle>
            </slot>
            <span v-if="badge !== undefined || kbds?.length" :class="ui.extras({ class: theme?.extras })">
                <ControlExtras :embedded="interactive" :badge="badge" :kbds="kbds" />
            </span>
            <ControlContent embedded :items="icons.trailing" />
        </span>
    </Surface>
</template>
