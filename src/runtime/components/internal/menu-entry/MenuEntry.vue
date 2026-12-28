<script setup lang="ts">
    import { get } from '@nuxt/ui/utils'
    import { injectListboxItemContext } from 'reka-ui'
    import { resolveIconName } from '../../../composables/useControlIcons'
    import global from '../../../ui.theme'
    import UIButton from '../../element/button/Button.vue'
    import UITitle from '../../element/title/Title.vue'
    import recipe from '../../navigation/menu/Menu.theme'
    import type { Menu } from '../../navigation/menu/Menu.types'

    const props = withDefaults(defineProps<{
        option?: boolean
        item: Menu.Item
        styles?: ReturnType<typeof recipe>
        menuTheme?: Menu.Props['theme']
        size?: Menu.Props['size']
        split?: boolean
        collapsed?: boolean
        custom?: boolean
        customTrailing?: boolean
        expanded?: boolean
        branch?: boolean
        labelKey?: string
        descriptionKey?: string
    }>(), { size: 'sm', labelKey: 'label', descriptionKey: 'description', styles: () => recipe() })

    const option = props.option ? injectListboxItemContext() : undefined

    function resolveIcon(): Menu.Item['activeIcon'] {
        if (props.expanded && props.item.activeIcon) return props.item.activeIcon
        if (typeof props.item.icon === 'string') return resolveIconName(props.item.icon)
        return props.item.icon
    }
</script>

<template>
    <UIButton
        :color="item.color ?? 'neutral'"
        variant="ghost"
        :active="option?.isSelected.value"
        :active-color="global.defaultVariants.color"
        active-variant="soft"
        shared-indicator data-slot="item"
        :disabled="item.disabled"
        :loading="item.loading"
        :size="size"
        :icon="custom ? undefined : resolveIcon()"
        :badge="collapsed || custom ? undefined : item.badge"
        :kbds="collapsed || custom || customTrailing ? undefined : item.kbds"
        :chip="custom ? undefined : item.chip"
        :avatar="custom ? undefined : item.avatar"
        :active-icon="!custom && !branch ? item.activeIcon : undefined"
        :theme="{
            base: styles.link({ split, size, class: [menuTheme?.item, item.ui?.item, menuTheme?.link, item.ui?.link, item.class] }),
            label: styles.buttonLabel(),
            ripple: 'menu-ripple',
            leadingIcon: styles.itemLeadingIcon({ class: [menuTheme?.linkLeadingIcon, item.ui?.linkLeadingIcon, menuTheme?.itemLeadingIcon, item.ui?.itemLeadingIcon] }),
            kbds: styles.itemTrailingKbds({ class: [menuTheme?.itemTrailingKbds, item.ui?.itemTrailingKbds] }),
            leadingAvatar: styles.itemLeadingAvatar({ class: [menuTheme?.itemLeadingAvatar, item.ui?.itemLeadingAvatar] }),
            trailingIcon: styles.itemTrailingIcon({ class: [menuTheme?.itemTrailingIcon, item.ui?.itemTrailingIcon] }),
        }"
        :active-class="styles.current()"
    >
        <template v-if="$slots.action" #action><slot name="action" /></template>
        <template v-if="$slots.leading" #leading="scope"><slot name="leading" v-bind="scope" /></template>
        <template v-if="!item['aria-label'] || get(item, labelKey) || get(item, descriptionKey) || $slots.default || $slots.label" #default="scope">
            <slot v-bind="scope">
                <UITitle
                    inline size="inherit"
                    :theme="{
                        root: styles.itemWrapper({ class: [menuTheme?.itemWrapper, item.ui?.itemWrapper] }),
                        title: styles.itemLabel({ class: [menuTheme?.linkLabel, item.ui?.linkLabel, menuTheme?.itemLabel, item.ui?.itemLabel] }),
                        description: styles.itemDescription({ class: [menuTheme?.itemDescription, item.ui?.itemDescription] }),
                    }"
                >
                    <template #title>
                        <slot name="label" v-bind="scope">{{ get(item, labelKey) }}</slot>
                        <slot name="external" />
                    </template>
                    <template v-if="get(item, descriptionKey) || $slots.description" #description>
                        <slot name="description" v-bind="scope">{{ get(item, descriptionKey) }}</slot>
                    </template>
                </UITitle>
            </slot>
        </template>
        <template v-if="$slots.trailing" #trailing="scope"><slot name="trailing" v-bind="scope" /></template>
    </UIButton>
</template>
