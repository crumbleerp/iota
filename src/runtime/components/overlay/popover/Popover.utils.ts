import type { Popover } from './Popover.types'

const POPOVER_OPTIONS = {
    morph: true,
    open: true,
    defaultOpen: true,
    mode: true,
    openDelay: true,
    closeDelay: true,
    enableTouch: true,
    modal: true,
    dismissible: true,
    portal: true,
    reference: true,
    location: true,
    arrow: true,
    text: true,
} satisfies Record<keyof Popover.Props, true>

/** Forward every shared surface option while keeping control props local. */
export const POPOVER_KEYS = Object.keys(POPOVER_OPTIONS) as (keyof Popover.Props)[]

/** Vuetify-style popup anchors, including logical sides for RTL layouts. */
export const LOCATIONS = [
    'top', 'top left', 'top center', 'top right', 'top start', 'top end',
    'bottom', 'bottom left', 'bottom center', 'bottom right', 'bottom start', 'bottom end',
    'left', 'left top', 'left center', 'left bottom',
    'right', 'right top', 'right center', 'right bottom',
    'start', 'start top', 'start center', 'start bottom',
    'end', 'end top', 'end center', 'end bottom',
    'center', 'center center',
] as const

/**
 * Resolve a logical or physical anchor for Nuxt UI.
 * @param location Requested side and alignment.
 * @param rtl Whether the provider reads right to left.
 * @returns Placement overrides for the shared popup surface.
 */
export function resolvePosition(location: typeof LOCATIONS[number], rtl: boolean): {
    side: 'top' | 'bottom' | 'left' | 'right'
    align: 'start' | 'center' | 'end'
    sideOffset?: number
    alignOffset?: number
    avoidCollisions?: boolean
    'data-centered'?: boolean
} {
    const [side, align = 'center'] = location.split(' ')
    if (side === 'center') return { side: 'bottom', align: 'center', sideOffset: 0, alignOffset: 0, avoidCollisions: false, 'data-centered': true }

    const start = rtl ? 'right' : 'left'
    const end = rtl ? 'left' : 'right'
    const sides = { start, end, left: 'left', right: 'right', top: 'top', bottom: 'bottom' } as const
    const alignment = { [start]: 'start', [end]: 'end', start: 'start', end: 'end', top: 'start', bottom: 'end', center: 'center' } as const

    return { side: sides[side as keyof typeof sides], align: alignment[align] ?? 'center' }
}
