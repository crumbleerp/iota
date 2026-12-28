<script setup lang="ts" generic="Name extends UI.Icon.Name = UI.Icon.Name">
    import { useLocale } from '@nuxt/ui/composables/useLocale'
    import { computed } from 'vue'
    import { useControlIcons } from '../../../composables/useControlIcons'
    import global from '../../../ui.theme'
    import Actions from '../../internal/actions/Actions.vue'
    import ControlContent from '../../internal/control-content/ControlContent.vue'
    import UIButton from '../button/Button.vue'
    import UICard from '../card/Card.vue'
    import UITitle from '../title/Title.vue'
    import UITransition from '../transition/Transition.vue'
    import { ALERT_CLOSE } from './Alert.const'
    import recipe from './Alert.theme'
    import type { Alert } from './Alert.types'

    defineOptions({ inheritAttrs: false })
    const props = withDefaults(defineProps<Alert.Props<Name>>(), { color: global.defaultVariants.color, variant: 'solid', orientation: 'vertical', chip: undefined })
    const open = defineModel<boolean>('open', { default: true })
    const emit = defineEmits<{ 'after:leave': [] }>()
    defineSlots<Alert.Slots>()

    const { t } = useLocale()
    const { icons } = useControlIcons<Name>(props)

    let point: { x: number, y: number } | undefined
    const methods = {
        dismiss(event?: MouseEvent) {
            const button = event?.currentTarget
            if (event?.detail) point = { x: event.clientX, y: event.clientY }
            else if (button instanceof Element) {
                const bounds = button.getBoundingClientRect()
                point = { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 }
            }
            open.value = false
        },
        resolveOrigin() {
            const origin = point
            point = undefined
            return origin
        },
    }

    const ui = computed<ReturnType<typeof recipe>>(() => recipe({ orientation: props.orientation }))
</script>

<template>
    <UITransition variant="bubble" :origin="methods.resolveOrigin" :appear="appear" @after-leave="emit('after:leave')">
        <UICard
            v-if="open"
            role="alert" v-bind="$attrs" :as="as" :color="color" :variant="variant"
            :data-orientation="orientation" :separator="false"
            :theme="{ root: ui.root({ class: theme?.root }), body: ui.body({ class: theme?.body }), footer: ui.footer({ class: theme?.footer }) }"
        >
            <div v-if="icons.leading.length || avatar || chip || $slots.leading" data-slot="leading" :class="ui.leading({ class: theme?.leading })">
                <slot name="leading" :ui="ui">
                    <ControlContent
                        :items="icons.leading" :avatar="avatar" :chip="chip" avatar-size="sm"
                        :icon-class="ui.icon({ class: theme?.icon })" :avatar-class="ui.avatar({ class: theme?.avatar })"
                    />
                </slot>
            </div>
            <div data-slot="wrapper" :class="ui.wrapper({ class: theme?.wrapper })">
                <UITitle
                    compact :title="title" :description="description"
                    :theme="{ root: ui.caption({ class: theme?.caption }), title: ui.title({ class: theme?.title }), description: ui.description({ class: theme?.description }) }"
                >
                    <template v-if="$slots.title" #title><slot name="title" /></template>
                    <template v-if="$slots.description" #description><slot name="description" /></template>
                </UITitle>
                <div v-if="actions?.length || $slots.actions" data-slot="actions" :class="ui.actions({ class: theme?.actions })">
                    <slot name="actions"><Actions :actions="actions" /></slot>
                </div>
            </div>
            <ControlContent :items="icons.trailing" :icon-class="ui.icon({ class: theme?.icon })" />
            <slot name="close" :ui="ui" :close="methods.dismiss">
                <UIButton
                    v-if="close" data-slot="close" size="xs" variant="ghost"
                    :aria-label="t('alert.close')" :theme="{ base: ui.close({ class: theme?.close }) }"
                    v-bind="Object.assign({ icon: closeIcon ?? ALERT_CLOSE }, typeof close === 'object' && close)"
                    @click="methods.dismiss"
                />
            </slot>
            <template v-if="$slots.footer" #footer><slot name="footer" /></template>
        </UICard>
    </UITransition>
</template>
