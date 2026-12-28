<script setup lang="ts">
    import UIAvatar from '../../element/avatar/Avatar.vue'
    import UIAvatarGroup from '../../element/avatar-group/AvatarGroup.vue'
    import UIChip from '../../element/chip/Chip.vue'
    import UIIcon from '../../element/icon/Icon.vue'
    import Loader from '../loader/Loader.vue'
    import type { Control } from './ControlContent.types'
    import type { Avatar } from '../../element/avatar/Avatar.types'

    defineProps<{
        chip?: Control.Accessories['chip']
        avatar?: Control.Accessories['avatar']
        avatarClass?: string
        avatarSize?: Avatar.Props['size']
        items: UI.Icon.Groups['leading']
        embedded?: boolean
        disabled?: boolean
        loading?: boolean
        spinner?: UI.Icon.Groups['leading'][number]
        slotName?: string
        iconClass?: string
    }>()
</script>

<template>
    <Loader v-if="loading" :icon="spinner" class="size-4" />
    <template v-else>
        <UIChip v-if="chip" as="span" size="xs" inset :standalone="!items.length" v-bind="typeof chip === 'object' ? chip : {}">
            <ControlContent v-if="items.length" :items="items.slice(0, 1)" :embedded="embedded" :disabled="disabled" :slot-name="slotName" :icon-class="iconClass" />
        </UIChip>
        <UIIcon
            v-for="(item, index) in chip ? items.slice(1) : items"
            :key="index"
            v-bind="item"
            :embedded="embedded"
            :data-slot="slotName"
            :disabled="disabled || item.disabled"
            :class="iconClass"
        />
        <UIAvatarGroup v-if="Array.isArray(avatar) && avatar.length" :size="avatarSize ?? '2xs'" data-slot="leadingAvatar" :class="avatarClass">
            <UIAvatar v-for="(member, index) in avatar" :key="index" v-bind="member" />
        </UIAvatarGroup>
        <UIAvatar v-else-if="avatar && !Array.isArray(avatar)" :size="avatarSize ?? '2xs'" v-bind="avatar" data-slot="leadingAvatar" :class="avatarClass" />
    </template>
</template>
