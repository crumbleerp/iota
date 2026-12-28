import { useLocale } from '@nuxt/ui/composables/useLocale'
import { computed, onMounted, onUnmounted, shallowRef, type ComputedRef } from 'vue'

/** Keep SSR and hydration aligned until the browser language is available. */
export function useDateLocale(): ComputedRef<string> {
    const { locale } = useLocale()
    const language = shallowRef<string>()
    const methods = {
        update() {
            language.value = navigator.language
        },
    }

    onMounted(() => {
        methods.update()
        window.addEventListener('languagechange', methods.update)
    })
    onUnmounted(() => window.removeEventListener('languagechange', methods.update))

    return computed(() => language.value ?? locale.value.code)
}
