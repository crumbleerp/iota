<script setup lang="ts">
    import { DROPDOWN_DEFAULTS } from '../dropdown/Dropdown.const'
    import UIDropdown from '../dropdown/Dropdown.vue'
    import type { Menu } from '../../navigation/menu/Menu.types'
    import type { Dropdown } from '../dropdown/Dropdown.types'
    import type { DropdownMenuSlots } from '@nuxt/ui'

    const props = withDefaults(defineProps<Omit<Dropdown.Props, 'mode' | 'reference'>>(), DROPDOWN_DEFAULTS)
    const emit = defineEmits<{ 'update:open': [value: boolean] }>()
    const items = defineModel<Menu.Item[] | Menu.Item[][]>('items')
    const query = defineModel<string>('searchTerm')
    const model = defineModel<string | string[]>()
    defineSlots<Menu.Slots & Pick<DropdownMenuSlots, 'default'>>()
</script>

<template>
    <UIDropdown
        v-bind="props"
        v-model:items="items"
        v-model:search-term="query"
        v-model="model"
        mode="context"
        @update:open="emit('update:open', $event)"
        :content="{ side: 'bottom', align: 'start', sideOffset: 4, ...content }"
    >
        <template v-for="(_, name) in $slots" #[name]="scope">
            <slot :name="name" v-bind="scope" />
        </template>
    </UIDropdown>
</template>
