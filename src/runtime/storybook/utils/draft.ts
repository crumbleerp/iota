import { defineComponent, h, ref } from 'vue'
import Field from '../../components/form/field/Field.vue'
import type { ModelModifiers } from '@nuxt/ui'

/** Keep a draft local to the mounted panel so examples can demonstrate unmounting. */
export const Draft = defineComponent(() => {
    const value = ref<string>('')
    return () => h(Field<UI.Icon.Name, string, ModelModifiers>, {
        modelValue: value.value,
        'onUpdate:modelValue': input => { value.value = String(input ?? '') },
    })
})
