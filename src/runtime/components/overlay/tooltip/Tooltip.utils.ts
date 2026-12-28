import { h } from 'vue'
import Tooltip from './Tooltip.vue'
import type { Hint } from './Tooltip.types'
import type { VNode } from 'vue'

/** Preserve the original trigger when no tooltip content is requested. */
export function renderHint(tooltip: Hint['tooltip'], label: string | undefined, trigger?: (text?: string) => VNode[]): VNode | undefined {
    const options = typeof tooltip === 'object' ? tooltip : {}
    const text = typeof tooltip === 'string' ? tooltip : options.text ?? label
    if (!tooltip || options.disabled || (!text && !options.kbds?.length)) return trigger?.()[0]
    return h(Tooltip, { ...options, text }, { default: () => trigger?.(text) })
}
