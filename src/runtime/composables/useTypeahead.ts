import { onScopeDispose } from 'vue'

/** Find the next matching control, wrapping at the end of the list.
 * @param delay Idle time in milliseconds before starting a new query.
 * @returns A search handler scoped to one control list.
 */
export function useTypeahead(delay = 500): {
    clear: () => void
    find: (controls: HTMLElement[], index: number, key: string) => HTMLElement | undefined
} {
    let prefix = ''
    let timer: ReturnType<typeof setTimeout> | undefined
    const methods = {
        clear() {
            clearTimeout(timer)
            prefix = ''
        },
        find(controls: HTMLElement[], index: number, key: string) {
            clearTimeout(timer)
            prefix += key.toLocaleLowerCase()
            timer = setTimeout(methods.clear, delay)
            return [...controls.slice(index + 1), ...controls.slice(0, index + 1)].find(control =>
                control.textContent?.trim().toLocaleLowerCase().startsWith(prefix))
        },
    }
    onScopeDispose(methods.clear)
    return methods
}
