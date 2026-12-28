<script setup lang="ts" generic="Name extends UI.Icon.Name">
    import NuxtSeparator from '@nuxt/ui/components/Separator.vue'
    import { useControlIcons } from '../../../composables/useControlIcons'
    import ControlContent from '../../internal/control-content/ControlContent.vue'
    import ControlExtras from '../../internal/control-content/ControlExtras.vue'
    import type { Separator } from './Separator.types'
    import type { SeparatorSlots } from '@nuxt/ui'

    const props = defineProps<Separator.Props<Name>>()
    defineSlots<SeparatorSlots>()
    const { icons } = useControlIcons<Name>(props)
</script>

<template>
    <NuxtSeparator
        :as="as" :orientation="orientation" :position="position" :decorative="decorative"
        :color="color" :size="size" :type="type" :ui="theme"
    >
        <template v-if="$slots.default || label || icons.leading.length || icons.trailing.length || avatar || chip || badge !== undefined || kbds?.length" #default="{ ui }">
            <slot :ui="ui">
                <ControlContent
                    embedded :items="icons.leading" :avatar="avatar" :chip="chip" slot-name="icon"
                    :icon-class="ui.icon({ class: theme?.icon })" :avatar-class="ui.avatar({ class: theme?.avatar })"
                />
                <span v-if="label" data-slot="label" :class="ui.label({ class: theme?.label })">{{ label }}</span>
                <ControlExtras :badge="badge" :kbds="kbds" />
                <ControlContent embedded :items="icons.trailing" slot-name="icon" :icon-class="ui.icon({ class: theme?.icon })" />
            </slot>
        </template>
    </NuxtSeparator>
</template>
