import type { Ref } from 'vue'

/** Read and toggle keys in a single or multiple selection model.
 * @param model Bound selection with an optional initial value.
 * @returns Membership and toggle operations.
 */
export function useSelection(model: Ref<string | string[] | undefined>): {
    includes: (key: string) => boolean
    toggle: (key: string, multiple: boolean, collapsible: boolean, selected?: boolean) => void
} {
    const methods = {
        includes(key: string) {
            return Array.isArray(model.value) ? model.value.includes(key) : model.value === key
        },
        toggle(key: string, multiple: boolean, collapsible: boolean, selected: boolean = methods.includes(key)) {
            model.value = resolveSelection(model.value, key, multiple, collapsible, selected, '')
        },
    }
    return methods
}

/** Resolve an optional single choice or a list of independent choices without coercing numeric keys. */
export function resolveSelection<T extends string | number>(
    value: T | T[] | undefined, key: T, multiple: boolean, collapsible: boolean, selected: boolean, empty?: T,
): T | T[] | undefined {
    if (!multiple) return selected && collapsible ? empty : key
    const values = Array.isArray(value) ? value : []
    return selected ? values.filter(value => value !== key) : [...values, key]
}
