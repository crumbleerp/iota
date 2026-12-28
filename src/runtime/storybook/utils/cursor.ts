import { h, ref } from 'vue'
import type { Ref, VNode } from 'vue'

/** Create a pointer tracking area and keep its virtual anchor stable during exit. */
export function createCursorArea(): {
    state: Ref<{ open?: boolean, reference?: { getBoundingClientRect: () => DOMRect } }>
    createTarget: () => VNode
    } {
    const state = ref<{ open?: boolean, reference?: { getBoundingClientRect: () => DOMRect } }>({})
    const methods = {
        move(event: PointerEvent) {
            const point = new DOMRect(event.clientX, event.clientY)
            state.value = { open: true, reference: { getBoundingClientRect: () => point } }
        },
        leave() {
            state.value.open = undefined
        },
        createTarget() {
            return h('div', {
                class: 'grid h-40 w-64 place-items-center rounded-xl bg-elevated',
                onPointerenter: methods.move,
                onPointermove: methods.move,
                onPointerleave: methods.leave,
            }, 'Move the pointer here')
        },
    }

    return { state, createTarget: methods.createTarget }
}
