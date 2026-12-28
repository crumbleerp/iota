<script setup lang="ts">
    import NuxtFormField from '@nuxt/ui/components/FormField.vue'
    import UITitle from '../../element/title/Title.vue'
    import FieldHelp from '../../internal/field-help/FieldHelp.vue'
    import recipe from './FieldForm.theme'
    import type { FormFieldProps, FormFieldSlots } from '@nuxt/ui'

    withDefaults(defineProps<{
        label?: string
        description?: string
        help?: string
        error?: FormFieldProps['error']
        theme?: FormFieldProps['ui']
    } & /* @vue-ignore */ Omit<FormFieldProps, 'ui' | 'error' | 'help' | 'label' | 'description'>>(), { error: undefined })

    defineSlots<FormFieldSlots>()
</script>

<template>
    <NuxtFormField :label="label" :description="description" :help="help" :error="error" :ui="theme">
        <template v-for="name in Object.keys($slots).filter(key => !['label', 'description', 'error', 'hint', 'default', 'help'].includes(key))" #[name]="scope">
            <slot :name="name as keyof FormFieldSlots" v-bind="scope" />
        </template>
        <template #default="scope">
            <div :class="(help || $slots.help) && error !== false ? 'flex flex-col' : 'contents'">
                <FieldHelp
                    :enabled="!!(help || $slots.help) && error !== false"
                    :visible="!scope.error || (typeof scope.error !== 'string' && !$slots.error)"
                    :class="[recipe.slots.help, theme?.help]"
                >
                    <slot name="help" :help="help">{{ help }}</slot>
                </FieldHelp>
                <slot v-bind="scope" />
            </div>
        </template>
        <template v-if="$slots.help" #help="scope"><slot name="help" v-bind="scope" /></template>
        <template v-if="label || $slots.label" #label="scope">
            <UITitle inline size="inherit" :title="scope.label">
                <template v-if="$slots.label" #title><slot name="label" v-bind="scope" /></template>
            </UITitle>
        </template>
        <template v-if="description || $slots.description" #description="scope">
            <UITitle inline size="inherit" :description="scope.description">
                <template v-if="$slots.description" #description><slot name="description" v-bind="scope" /></template>
            </UITitle>
        </template>
        <template #hint="{ hint }">
            <Transition name="field-hint">
                <span v-if="hint || $slots.hint" class="inline-block">
                    <slot name="hint" :hint="hint">{{ hint }}</slot>
                </span>
            </Transition>
        </template>
        <template #error="{ error }">
            <Transition name="field" mode="out-in">
                <div v-if="error && (typeof error === 'string' || $slots.error)" key="error" class="field-notice">
                    <div class="min-h-0 overflow-clip">
                        <slot name="error" :error="error">{{ error }}</slot>
                    </div>
                </div>
            </Transition>
        </template>
    </NuxtFormField>
</template>
