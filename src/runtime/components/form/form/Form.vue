<script setup lang="ts" generic="T extends Record<string, unknown>">
    import Form from '@nuxt/ui/components/Form.vue'
    import { getCurrentInstance, type ComponentPublicInstance } from 'vue'
    import { FORM_MODELS } from './Form.const'
    import type { FormSlots } from '@nuxt/ui'

    const model = defineModel<T>({ required: true })
    defineSlots<FormSlots>()
    FORM_MODELS.set(getCurrentInstance()!, model)
    const form = useTemplateRef<ComponentPublicInstance>('form')
    defineExpose({ form })
</script>

<template>
    <Form ref="form" :state="model" v-slot="scope">
        <slot v-bind="scope" />
    </Form>
</template>
