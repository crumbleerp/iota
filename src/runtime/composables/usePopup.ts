import { useLocale } from '@nuxt/ui/composables/useLocale'
import { computed } from 'vue'
import { resolvePosition } from '../components/overlay/popover/Popover.utils'
import type { LOCATIONS } from '../components/overlay/popover/Popover.utils'
import type { ComputedRef } from 'vue'

/** Resolve the panel location in the active reading direction. */
export function usePopup(props: { location?: typeof LOCATIONS[number] }): ComputedRef<ReturnType<typeof resolvePosition> | undefined> {
    const { dir } = useLocale()
    return computed<ReturnType<typeof resolvePosition> | undefined>(() => props.location && resolvePosition(props.location, dir.value === 'rtl'))
}
