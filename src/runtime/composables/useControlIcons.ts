import { computed, type ComputedRef } from 'vue'
import { prefersReducedMotion } from './useMotion'
import type { Control } from '../components/internal/control-content/ControlContent.types'

/** Play eligible icons in a control, optionally restricting playback to a slot. */
export function playIcons(root?: Element | null, selector = '[data-ui-motion]:not([data-ui-loader])'): void {
    if (!root || prefersReducedMotion()) return
    for (const icon of root.querySelectorAll(selector)) icon.dispatchEvent(new Event('ui-play'))
}

/** Run a control's feedback once, then dispatch its listeners together. */
export async function pressControl(
    event: MouseEvent,
    ripple?: { play: (event: MouseEvent) => void } | null,
    content?: Element | null,
    listeners?: ((event: MouseEvent) => unknown) | ((event: MouseEvent) => unknown)[],
): Promise<void> {
    ripple?.play(event)
    playIcons(content)
    if (!listeners) return
    await Promise.all((Array.isArray(listeners) ? listeners : [listeners]).map(listener => listener(event)))
}

/** Normalize Nuxt icon names to the scoped format accepted by UIIcon. */
export function resolveIconName(name: string): UI.Icon.Name {
    return name.replace(/^i-([^-]+)-/, '$1:') as UI.Icon.Name
}

const methods = {
    resolveIcon(item: UI.Icon.Item<UI.Icon.Name>) {
        if (typeof item === 'string') return { name: item }
        return { name: item.name, state: item.state, size: item.size, speed: item.speed, label: item.label, tooltip: item.tooltip, disabled: item.disabled, onClick: item.onClick }
    },
}

/** Group a single icon or an ordered list using the same slot rules across controls. */
export function resolveIcons(
    icon?: UI.Icon.Item<UI.Icon.Name> | readonly UI.Icon.Item<UI.Icon.Name>[],
    leading?: boolean,
    trailing?: boolean,
): UI.Icon.Groups {
    const groups: UI.Icon.Groups = { leading: [], trailing: [] }
    if (!icon) return groups
    const fallback = trailing && !leading ? 'trailing' : 'leading'
    for (const item of typeof icon === 'string' || 'name' in icon ? [icon] : icon) {
        const slot = typeof item === 'string' ? fallback : item.slot ?? fallback
        groups[slot].push(methods.resolveIcon(item))
        if (leading && trailing && (typeof item === 'string' || !item.slot)) {
            groups.trailing.push(methods.resolveIcon(item))
        }
    }
    return groups
}

/** Resolve control icon shorthand, explicit sides and stateful poses in display order. */
export function useControlIcons<Name extends UI.Icon.Name>(props: Control.Icons<Name> & {
    leading?: boolean
    trailing?: boolean
}): {
    play: (root?: Element | null) => void
    icons: ComputedRef<UI.Icon.Groups>
    loadingIcon: ComputedRef<UI.Icon.Groups['leading'][number] | undefined>
} {
    const icons = computed<UI.Icon.Groups>(() => {
        const groups = resolveIcons(props.icon, props.leading, props.trailing)
        if (props.leadingIcon) groups.leading = [methods.resolveIcon(props.leadingIcon)]
        if (props.trailingIcon && props.trailing !== false) groups.trailing = [methods.resolveIcon(props.trailingIcon)]
        return groups
    })

    return {
        icons,
        play: playIcons,
        loadingIcon: computed<UI.Icon.Groups['leading'][number] | undefined>(() => props.loadingIcon && methods.resolveIcon(props.loadingIcon)),
    }
}
