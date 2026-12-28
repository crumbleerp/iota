import { createVNode, type FunctionalComponent } from 'vue'
import UIIcon from '../../element/icon/Icon.vue'

const indicators = new Map<UI.Icon.Name, FunctionalComponent>()

/** Create an embedded Iota indicator for selection controls.
 * @param icon Icon name or motion options.
 * @returns A functional icon that inherits the indicator size.
 */
export function createIndicator(icon: UI.Icon.Name | UI.Icon.Groups['leading'][number]): FunctionalComponent {
    const cached = typeof icon === 'string' && indicators.get(icon)
    if (cached) return cached
    const render: FunctionalComponent = () => createVNode(UIIcon, { ...(typeof icon === 'string' ? { name: icon } : icon), embedded: true, 'data-slot': 'icon', 'aria-hidden': true })
    if (typeof icon === 'string') indicators.set(icon, render)
    return render
}
