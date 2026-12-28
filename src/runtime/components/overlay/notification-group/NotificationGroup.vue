<script setup lang="ts">
    import { omit } from '@nuxt/ui/utils'
    import { computed } from 'vue'
    import { useNotifications } from '../../../composables/useNotifications'
    import UIContainer from '../../element/container/Container.vue'
    import UINotification from '../notification/Notification.vue'
    import { NOTIFICATION_MAX } from './NotificationGroup.const'
    import recipe from './NotificationGroup.theme'
    import type { Notification } from '../notification/Notification.types'

    const props = withDefaults(defineProps<{
        position?: keyof typeof recipe.variants.position
        duration?: number
        max?: number
        expand?: boolean
        pauseOnInteraction?: boolean
        progress?: Notification.Props['progress']
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
    }>(), { position: 'bottom-right', max: NOTIFICATION_MAX, expand: true, pauseOnInteraction: true, progress: true })

    const { group, remove } = useNotifications()
    const visible = computed<Notification.Entry[]>(() => group.entries.value.slice(0, Math.max(0, props.max)))
    const ui = computed<ReturnType<typeof recipe>>(() => recipe({ position: props.position, stacked: !props.expand, visible: !!visible.value.length }))
</script>

<template>
    <UIContainer as="div" :class="ui.root({ class: theme?.root })" :data-position="position">
        <div data-slot="notifications" :class="ui.list({ class: theme?.list })">
            <UINotification
                v-for="entry in visible" :key="entry.key"
                :duration="duration" :pause-on-interaction="pauseOnInteraction" :progress="progress"
                v-bind="omit(entry.options, ['id', 'onUpdate:open'])"  :open="entry.open" :revision="entry.revision"
                @vue:mounted="group.attach(entry.key)" @vue:unmounted="group.detach(entry.key)"
                @update:open="!$event && remove(entry.id)" @after:leave="group.finish(entry.key)"
            />
        </div>
    </UIContainer>
</template>
