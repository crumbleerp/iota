import { h } from 'vue'
import Button from '../../components/element/button/Button.vue'
import type { LOCATIONS } from '../../components/overlay/popover/Popover.utils'
import type { VNode } from 'vue'

const positions = [
    ['top left', 'top', 'top right'],
    ['left top', 'right top'],
    ['left', 'center', 'right'],
    ['left bottom', 'right bottom'],
    ['bottom left', 'bottom', 'bottom right'],
] as const satisfies readonly (readonly typeof LOCATIONS[number][])[]

/**
 * Show each physical placement next to a real trigger.
 * @param renderPanel Render a controlled overlay for one position.
 * @returns A comparison grid shared by tooltip and popover stories.
 */
export function createPlacements(renderPanel: (location: typeof LOCATIONS[number], createTrigger: () => VNode) => VNode): VNode {
    return h('div', { class: 'grid gap-4 py-12' }, positions.map(row =>
        h('div', { class: 'grid grid-cols-3 gap-2' }, row.map(location =>
            h('div', {
                key: location,
                class: 'flex w-52 items-center justify-center first:justify-end last:col-start-3 last:justify-start',
            }, [
                renderPanel(location, () => h(Button, { class: 'h-16 w-24', icon: 'refresh', 'aria-label': `Refresh revisions, ${location}`, variant: 'outline' })),
            ])))))
}
