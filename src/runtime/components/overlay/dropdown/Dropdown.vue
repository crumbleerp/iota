<script setup lang="ts">
    import { omit, pick } from '@nuxt/ui/utils'
    import UIMenu from '../../navigation/menu/Menu.vue'
    import { POPOVER_KEYS } from '../popover/Popover.utils'
    import UIPopover from '../popover/Popover.vue'
    import { DROPDOWN_DEFAULTS } from './Dropdown.const'
    import type { Dropdown } from './Dropdown.types'
    import type { Menu } from '../../navigation/menu/Menu.types'
    import type { DropdownMenuSlots } from '@nuxt/ui'

    defineOptions({ inheritAttrs: false })
    const props = withDefaults(defineProps<Dropdown.Props>(), DROPDOWN_DEFAULTS)
    const emit = defineEmits<{ drag: [event: Menu.DragEvent], 'after:leave': [], 'update:open': [value: boolean], 'close:prevent': [], close: [], enter: [], leave: [] }>()
    const items = defineModel<Menu.Item[] | Menu.Item[][]>('items')
    const query = defineModel<string>('searchTerm')
    const model = defineModel<string | string[]>()
    defineSlots<Menu.Slots & Pick<DropdownMenuSlots, 'default'>>()
    const menu = useTemplateRef<{ focus: (last?: boolean) => void, collapse: () => Promise<void> | undefined }>('menu')
    const popup = useTemplateRef<InstanceType<typeof UIPopover>>('popup')
    defineExpose({ focus: () => menu.value?.focus() })
</script>

<template>
    <UIPopover
        ref="popup"
        kind="dropdown"
        v-bind="{ ...$attrs, ...pick(props, POPOVER_KEYS) }"
        :content="content"
        :theme="theme"
        :disabled="disabled"
        :before-leave="menu?.collapse"
        :section="section"
        :sub="sub"
        :unmount-on-hide="unmountOnHide"
        @focus-menu="autofocus && menu?.focus($event)"
        @enter="emit('enter')"
        @leave="emit('leave')"
        @close="emit('close')"
        @update:open="emit('update:open', $event)"
        @close:prevent="emit('close:prevent')"
        @after:leave="emit('after:leave')"
    >
        <template v-if="$slots.default" #default="scope">
            <slot v-bind="scope" />
        </template>
        <template v-if="items?.length || !text || $slots.panel" #content="{ close }">
            <slot name="panel" :close="close">
                <UIMenu
                    ref="menu" @drag="emit('drag', $event)"
                    v-bind="omit(props, [...POPOVER_KEYS, 'content', 'autofocus', 'section'])"
                    v-model:items="items"
                    v-model:search-term="query"
                    v-model="model"
                    :portal="portal"
                    floating
                    :orientation="orientation ?? 'vertical'"
                    @enter="popup?.cancelLeave(); emit('enter')"
                    @leave="popup?.leave(); emit('leave')"
                    @back="popup?.back()"
                    @close="close?.()"
                >
                    <template v-for="(_, name) in omit($slots, ['default', 'panel'])" #[name]="scope">
                        <slot :name="name" v-bind="scope" />
                    </template>
                </UIMenu>
            </slot>
        </template>
    </UIPopover>
</template>
