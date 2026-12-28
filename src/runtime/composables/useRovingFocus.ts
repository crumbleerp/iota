import type { Ref } from 'vue'

/** Resolve enabled controls within one navigation level.
 * @param root Container that owns this focus scope.
 * @param owner Selector delimiting nested scopes.
 * @param selector Focusable items inside the scope.
 * @returns Focus targets and wrapping arrow navigation.
 */
export function useRovingFocus(root: Readonly<Ref<HTMLElement | null>>, owner: string, selector: string): {
    getControls: () => HTMLElement[]
    focus: (last?: boolean) => void
    step: (controls: HTMLElement[], index: number, delta: 1 | -1, loop?: boolean) => HTMLElement | undefined
} {
    const methods = {
        getControls() {
            return Array.from(root.value?.querySelectorAll<HTMLElement>(selector) ?? [])
                .filter(element => element.closest(owner) === root.value)
        },
        focus(last = false) {
            const input = root.value?.querySelector('input')
            const target = input ?? methods.getControls().at(last ? -1 : 0) ?? root.value
            target?.focus({ preventScroll: true })
        },
        step(controls: HTMLElement[], index: number, delta: 1 | -1, loop = true) {
            return controls[index + delta] ?? (loop ? controls.at(delta === 1 ? 0 : -1) : undefined)
        },
    }
    return methods
}
