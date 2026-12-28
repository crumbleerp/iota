import { Comment, Fragment, isVNode, Text } from 'vue'
import type { VNode } from 'vue'

/** Find the first trigger across conditional slots and nested fragments. */
export function resolveTrigger(nodes?: unknown[]): VNode | undefined {
    for (const node of nodes ?? []) {
        if (!isVNode(node) || node.type === Comment || node.type === Text) continue
        if (node.type !== Fragment) return node
        if (!Array.isArray(node.children)) continue
        const trigger = resolveTrigger(node.children)
        if (trigger) return trigger
    }
}
