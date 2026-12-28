import { computed, getCurrentInstance, type ComputedRef, type Ref, type WritableComputedRef } from 'vue'
import { FORM_MODELS } from '../components/form/form/Form.const'

/** Bind a named control to its owner unless it already has an explicit model. */
export function useFormModel<T = unknown>(name: () => string | undefined): ComputedRef<{ modelValue?: T, 'onUpdate:modelValue'?: (value: unknown) => void }> {
    const instance = getCurrentInstance()
    let owner = instance?.parent
    while (owner && !FORM_MODELS.has(owner)) owner = owner.parent
    const model = owner && FORM_MODELS.get(owner)
    const path = computed<string[]>(() => {
        const props = instance?.vnode.props
        if (!model || props && ('modelValue' in props || 'model-value' in props)) return []
        const keys = (name() ?? '').split('.')
        return keys.some(key => !key || ['__proto__', 'constructor', 'prototype'].includes(key)) ? [] : keys
    })
    const methods = {
        update(value: unknown) {
            if (!model || !path.value.length) return
            const next = { ...model.value }
            let parent = next
            for (const key of path.value.slice(0, -1)) {
                const child = parent[key]
                parent = parent[key] = { ...typeof child === 'object' && child }
            }
            parent[path.value.at(-1)!] = value === '' ? undefined : value
            model.value = next
        },
    }
    return computed<{ modelValue?: T, 'onUpdate:modelValue'?: typeof methods.update }>(() => {
        if (!model || !path.value.length) return {}
        return {
            modelValue: path.value.reduce<unknown>((value, key) => (value as Record<string, unknown> | undefined)?.[key], model.value) as T,
            'onUpdate:modelValue': methods.update,
        }
    })
}

/** Use the named value for form controls that own their editing state. */
export function useFieldValue<T>(name: () => string | undefined, local: Ref<T>): WritableComputedRef<T> {
    const binding = useFormModel<T>(name)
    return computed<T>({
        get: () => 'modelValue' in binding.value ? binding.value.modelValue as T : local.value,
        set(value) {
            if (binding.value['onUpdate:modelValue']) binding.value['onUpdate:modelValue'](value)
            else local.value = value
        },
    })
}
