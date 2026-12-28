import { onScopeDispose, shallowRef, type Ref } from 'vue'

/** Cycle through the available keys with one unselected interval.
 * @param keys Ordered destinations in the story.
 * @returns The current key, writable for manual selection.
 */
export function useCycle<T extends string | number>(keys: T[]): Ref<T | undefined> {
    const selection = shallowRef<T>()
    selection.value = keys[0]
    const timer = setInterval(() => {
        const index = selection.value === undefined ? -1 : keys.indexOf(selection.value)
        selection.value = keys[index + 1]
    }, 1500)
    onScopeDispose(() => clearInterval(timer))
    return selection
}
