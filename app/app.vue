<script setup lang="ts">
    import UIProvider from '@nuxt/ui/components/App.vue'

    const email = ref<boolean>(true)
    const push = ref<boolean>(false)
    const notifications = useNotifications()
</script>

<template>
    <UIProvider>
        <main class="grid min-h-screen place-items-center bg-default p-6">
            <UICard title="Notifications" class="w-full max-w-md">
                <div class="grid gap-4">
                    <UISwitch v-model="email" label="Email updates" />
                    <UISwitch v-model="push" label="Push notifications" />
                </div>
                <template #footer>
                    <UIButton label="Save changes" @click="notifications.add('Changes saved')" />
                </template>
            </UICard>
        </main>
        <UINotificationGroup />
    </UIProvider>
</template>
