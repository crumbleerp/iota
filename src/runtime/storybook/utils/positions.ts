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
    return h('div', { class: 'grid w-full max-w-xl gap-3' }, positions.map(row =>
        h('div', { class: 'grid grid-cols-3 gap-1' }, row.map(location =>
            h('div', {
                key: location,
                class: 'flex min-w-0 items-center justify-center last:col-start-3',
            }, [
                renderPanel(location, () => h(Button, { class: 'w-full max-w-24', icon: 'refresh', 'aria-label': `Refresh revisions, ${location}`, variant: 'soft', color: 'neutral' })),
            ])))))
}
