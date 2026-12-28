<script setup lang="ts">
    import { useLocale } from '@nuxt/ui/composables/useLocale'
    import { get } from '@nuxt/ui/utils'
    import { pickLinkProps } from '@nuxt/ui/utils/link'
    import { playIcons, resolveIconName } from '../../../composables/useControlIcons'
    import global from '../../../ui.theme'
    import UIButton from '../../element/button/Button.vue'
    import UIIcon from '../../element/icon/Icon.vue'
    import recipe from './Breadcrumbs.theme'
    import type { Breadcrumbs } from './Breadcrumbs.types'
    import type { BreadcrumbProps } from '@nuxt/ui'

    const props = withDefaults(defineProps<{
        as?: BreadcrumbProps['as']
        items?: Breadcrumbs.Item[]
        color?: BreadcrumbProps['color']
        separatorIcon?: string | UI.Icon.Groups['leading'][number]
        labelKey?: string
        theme?: Breadcrumbs.Theme
    }>(), { as: 'nav', color: global.defaultVariants.color, labelKey: 'label' })
    const slots = defineSlots<Breadcrumbs.Slots>()
    const { dir, t } = useLocale()
    const ui = recipe()

    const methods = {
        resolvePath(): Breadcrumbs.Scope[] {
            return props.items?.map((item, index, path) => ({ item, index, active: item.active ?? index === path.length - 1, ui })) ?? []
        },
        play(event: Event) {
            if (event.currentTarget instanceof HTMLElement && !event.currentTarget.matches('[aria-disabled="true"]')) playIcons(event.currentTarget)
        },
    }
</script>

<template>
    <component :is="as" :aria-label="t('breadcrumb.label')" data-slot="root" :class="ui.root({ class: theme?.root })">
        <ol data-slot="list" :class="ui.list({ class: theme?.list })">
            <li v-for="{ item, index, active } in methods.resolvePath()" :key="index" data-slot="item" :class="ui.item({ class: [theme?.item, item.theme?.item] })">
                <span v-if="index" aria-hidden="true" data-slot="separator" :class="ui.separator({ class: [theme?.separator, item.theme?.separator] })">
                    <slot name="separator" v-bind="{ item, index, active, ui }">
                        <UIIcon
                            v-bind="typeof separatorIcon === 'string' ? { name: resolveIconName(separatorIcon) } : separatorIcon ?? { name: 'chevron', state: dir === 'rtl' ? 'left' : 'right' }"
                            embedded
                            :class="ui.separatorIcon({ class: [theme?.separatorIcon, item.theme?.separatorIcon] })"
                        />
                    </slot>
                </span>
                <slot :name="item.slot || 'item'" v-bind="{ item, index, active, ui }">
                    <UIButton
                        v-bind="pickLinkProps(item)"
                        as="span"
                        variant="link"
                        size="sm"
                        color="neutral"
                        :active="active"
                        :active-color="color"
                        :aria-current="index === (items?.length ?? 0) - 1 && active ? 'page' : undefined"
                        :tooltip="item.tooltip === true ? String(get(item, labelKey)) : item.tooltip"
                        :tabindex="item.tooltip && !item.to && !item.href && !item.disabled ? 0 : undefined"
                        :chip="item.chip"
                        :active-icon="item.activeIcon"
                        :leading-icon="item.leadingIcon"
                        :trailing-icon="item.trailingIcon"
                        :icon="item.icon"
                        :avatar="item.avatar"
                        :badge="item.badge"
                        :kbds="item.kbds"
                        :class="item.class"
                        :theme="{
                            base: ui.link({ class: [theme?.link, item.theme?.link] }),
                            leadingIcon: ui.linkLeadingIcon({ class: [theme?.linkLeadingIcon, item.theme?.linkLeadingIcon] }),
                            leadingAvatar: ui.linkLeadingAvatar({ class: [theme?.linkLeadingAvatar, item.theme?.linkLeadingAvatar] }),
                        }"
                        @pointerenter="methods.play"
                        @focus="methods.play"
                    >
                        <template v-if="slots[(item.slot || 'item') + '-leading']" #leading>
                            <slot :name="(item.slot || 'item') + '-leading'" v-bind="{ item, index, active, ui }" />
                        </template>
                        <span v-if="get(item, labelKey) || slots[(item.slot || 'item') + '-label']" :class="ui.linkLabel({ class: [theme?.linkLabel, item.theme?.linkLabel] })">
                            <slot :name="(item.slot || 'item') + '-label'" v-bind="{ item, index, active, ui }">{{ get(item, labelKey) }}</slot>
                        </span>
                        <template v-if="slots[(item.slot || 'item') + '-trailing']" #trailing>
                            <slot :name="(item.slot || 'item') + '-trailing'" v-bind="{ item, index, active, ui }" />
                        </template>
                    </UIButton>
                </slot>
            </li>
        </ol>
    </component>
</template>
