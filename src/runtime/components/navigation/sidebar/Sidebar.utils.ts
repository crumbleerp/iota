import { SIDEBAR_SIZE } from './Sidebar.const'

/** A zero container width means that layout has not been measured yet. */
export function sidebarLimit(available: number, min: number, max: number): number {
    const space = available > 0 ? available - SIDEBAR_SIZE.min : max
    return Math.max(min, Math.min(max, space))
}
