import { getCurrentInstance, onScopeDispose } from 'vue'
import type { Menu } from '../components/navigation/menu/Menu.types'
import type { App } from 'vue'

const DRAG_BUSES = new WeakMap<App, EventTarget>()

/** Subscribe within the current Vue application, including teleported menus.
 * @returns Scoped subscription and dispatch methods.
 */
export function useDrag(): {
    on: (phase: Menu.DragEvent['phase'], listener: (event: Menu.DragEvent) => void) => () => void
    emit: (event: Menu.DragEvent) => void
    } {
    const app = getCurrentInstance()?.appContext.app
    if (!app) throw new Error('Call useDrag during component setup')
    const bus = DRAG_BUSES.get(app) ?? new EventTarget()
    DRAG_BUSES.set(app, bus)
    const subscriptions = new Set<() => void>()
    onScopeDispose(() => {
        for (const off of subscriptions) off()
    })
    return {
        on(phase: Menu.DragEvent['phase'], listener: (event: Menu.DragEvent) => void) {
            const receive = (event: Event) => listener((event as CustomEvent<Menu.DragEvent>).detail)
            const off = () => {
                bus.removeEventListener(phase, receive)
                subscriptions.delete(off)
            }
            subscriptions.add(off)
            bus.addEventListener(phase, receive)
            return off
        },
        emit(event: Menu.DragEvent) {
            bus.dispatchEvent(new CustomEvent(event.phase, { detail: event }))
        },
    }
}
