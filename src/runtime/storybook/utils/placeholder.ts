import { h } from 'vue'
import type { VNode } from 'vue'

/**
 * Reserve space in stories for a component still missing from the kit.
 * @param name Future component name.
 * @param size Tailwind dimensions of the reserved space.
 * @returns A labelled, non-interactive placeholder.
 */
export function createPlaceholder(name: string, size?: string): VNode {
    return h('span', { class: ['grid box-border p-2 text-xs', size] }, [
        h('span', { class: 'grid place-items-center rounded-md border border-dashed border-current/30' }, name),
    ])
}
