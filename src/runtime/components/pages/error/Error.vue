<script setup lang="ts" generic="Name extends UI.Icon.Name = UI.Icon.Name">
    import { useLocale } from '@nuxt/ui/composables/useLocale'
    import { resolveAs } from '@nuxt/ui/utils'
    import { computed } from 'vue'
    import { useControlIcons } from '../../../composables/useControlIcons'
    import UIButton from '../../element/button/Button.vue'
    import UIContainer from '../../element/container/Container.vue'
    import UITitle from '../../element/title/Title.vue'
    import ControlContent from '../../internal/control-content/ControlContent.vue'
    import { ERROR_REDIRECT } from './Error.const'
    import recipe from './Error.theme'
    import type { Control } from '../../internal/control-content/ControlContent.types'
    import type { ErrorProps } from '@nuxt/ui'
    import type { Slot } from 'vue'
    import { clearError } from '#app'

    const props = withDefaults(defineProps<{
        as?: ErrorProps['as']
        error?: ErrorProps['error']
        icon?: Control.Icons<Name>['icon']
        redirect?: string
        clear?: boolean | Parameters<typeof UIButton<UI.Icon.Name>>[0]
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
    }>(), { clear: true, redirect: ERROR_REDIRECT })
    defineSlots<{
        leading?: Slot<{ ui: ReturnType<typeof recipe> }>
        statusCode?: Slot
        statusMessage?: Slot
        message?: Slot
        links?: Slot<{ clear: () => Promise<void> }>
    }>()

    const { t } = useLocale()
    const { icons } = useControlIcons<Name>(props)
    const ui = recipe()
    const tags = computed<{ root: string, statusMessage: string }>(() => resolveAs(props.as, { root: 'main', statusMessage: 'h1' }))
    const code = computed<number | undefined>(() => props.error?.statusCode ?? props.error?.status)
    const title = computed<string | undefined>(() => props.error?.statusMessage ?? props.error?.statusText ?? props.error?.message)
</script>

<template>
    <UIContainer :as="tags.root" data-slot="root" :class="ui.root({ class: theme?.root })">
        <div :class="ui.wrapper({ class: theme?.wrapper })">
            <div v-if="icon || code || $slots.leading || $slots.statusCode" :class="ui.status({ class: theme?.status })">
                <div v-if="icon || $slots.leading" data-slot="leading" :class="ui.leading({ class: theme?.leading })">
                    <slot name="leading" :ui="ui">
                        <ControlContent :items="[...icons.leading, ...icons.trailing]" slot-name="leadingIcon" :icon-class="ui.leadingIcon({ class: theme?.leadingIcon })" />
                    </slot>
                </div>
                <p v-if="code || $slots.statusCode" data-slot="statusCode" :class="ui.statusCode({ class: theme?.statusCode })">
                    <slot name="statusCode">{{ code }}</slot>
                </p>
            </div>
            <UITitle
                :as="tags.statusMessage" size="inherit" :title="title"
                :description="error?.message !== title ? error?.message : undefined"
                :theme="{ title: ui.statusMessage({ class: theme?.statusMessage }), description: ui.message({ class: theme?.message }) }"
            >
                <template v-if="$slots.statusMessage" #title><slot name="statusMessage" /></template>
                <template v-if="$slots.message" #description><slot name="message" /></template>
            </UITitle>
            <div v-if="clear || $slots.links" data-slot="links" :class="ui.links({ class: theme?.links })">
                <slot name="links" :clear="() => clearError({ redirect })">
                    <UIButton
                        v-if="clear" size="lg" color="primary" variant="solid" loading="auto"
                        :label="t('error.clear')" v-bind="typeof clear === 'object' ? clear : {}"
                        @click="clearError({ redirect })"
                    />
                </slot>
            </div>
        </div>
    </UIContainer>
</template>
