<script setup lang="ts">
    import { useFormField } from '@nuxt/ui/composables/useFormField'

    defineProps<{ enabled: boolean, visible: boolean }>()

    // Read Nuxt's original field id before the control registers a custom input id.
    const id = useFormField({}).id.value
</script>

<template>
    <div :id="enabled && id ? `${id}-help` : undefined" class="order-last min-w-0 max-w-full empty:hidden">
        <Transition name="field" mode="out-in">
            <div v-if="enabled && visible" class="field-notice">
                <div class="min-h-0 overflow-clip">
                    <slot />
                </div>
            </div>
        </Transition>
    </div>
</template>
