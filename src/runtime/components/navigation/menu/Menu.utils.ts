import type { Menu } from './Menu.types'

/** Normalize flat lists while retaining the original group references.
 * @param items Visible or stored items.
 * @returns A list of sibling groups.
 */
export function resolveGroups(items: Menu.Props['items']): Menu.Item[][] {
    if (!items?.length) return []
    return Array.isArray(items[0]) ? items as Menu.Item[][] : [items as Menu.Item[]]
}

/** Resolve a row from its group and item pairs.
 * @param items Root records.
 * @param path Alternating group and item indexes.
 * @returns The addressed item, if present.
 */
export function resolveItem(items: Menu.Props['items'], path: number[]): Menu.Item | undefined {
    let item: Menu.Item | undefined
    for (let i = 0; i < path.length; i += 2) {
        item = resolveGroups(items)[path[i]!]?.[path[i + 1]!]
        if (!item) return
        items = item.children
    }
    return item
}

/** Replace a single group and copy only its ancestors.
 * @param items Root or branch records.
 * @param path Group and row path.
 * @param group New siblings.
 * @param retain Preserve identity across immutable copies.
 * @returns A list with the original grouping.
 */
function replaceGroup(items: Menu.Props['items'], path: number[], group: Menu.Item[], retain?: (item: Menu.Item, copy: Menu.Item) => void): Menu.Item[] | Menu.Item[][] {
    const groups = resolveGroups(items)
    const section = path[0]!
    if (path.length > 2) {
        const index = path[1]!
        const parent = groups[section]![index]!
        const copy = { ...parent, children: replaceGroup(parent.children, path.slice(2), group, retain) }
        retain?.(parent, copy)
        group = groups[section]!.with(index, copy)
    }
    return Array.isArray(items?.[0]) ? groups.with(section, group) : group
}

/** Apply a validated move to a fresh tree in a single model update.
 * @param items Original tree.
 * @param transfer Source, target and insertion side.
 * @param drag Root permissions.
 * @param retain Preserve identity across immutable copies.
 * @returns New tree or undefined when the request is invalid.
 */
export function moveItem(items: Menu.Props['items'], transfer: Menu.Transfer, drag: Menu.Drag, retain?: (item: Menu.Item, copy: Menu.Item) => void): Menu.Props['items'] {
    const { from, to, placement } = transfer
    const source = resolveItem(items, from)
    const target = resolveItem(items, to)
    if (!source || !target || from.every((part, i) => part === to[i])) return
    if (!(source.drag?.move ?? (from.length === 2 && drag.move))) return
    if ([source, target].some(item => !!item.disabled || !!item.loading || item.type === 'label' || item.type === 'separator')) return
    const inside = placement === 'inside'
    const destination = inside ? to : to.slice(0, -2)
    const parent = resolveItem(items, destination)
    const siblings = from.length === to.length && from.slice(0, -1).every((part, i) => part === to[i])
    if (parent?.disabled || parent?.loading) return
    if ((inside || !siblings) && !(parent ? parent.drag?.into ?? drag.into : drag.move)) return
    const origin = resolveItem(items, from.slice(0, -2))
    const group = resolveGroups(origin ? origin.children : items)[from.at(-2)!]!.slice()
    const index = from.at(-1)!
    if (inside && origin === target && !from.at(-2) && !index) return
    if (!inside && !siblings && origin === parent) return
    if (siblings && group.slice(Math.min(index, to.at(-1)!), Math.max(index, to.at(-1)!) + 1)
        .some(item => !!item.disabled || !!item.loading || item.type === 'label' || item.type === 'separator')) return
    group.splice(index, 1)
    const next = replaceGroup(items, from, group, retain)
    const path = destination.slice()
    if (from.slice(0, -1).every((part, i) => path[i] === part) && path[from.length - 1]! > index) path[from.length - 1]!--
    const container = resolveItem(next, path)
    const groups = resolveGroups(container ? container.children : next)
    const section = inside ? 0 : to.at(-2)!
    const result = groups[section]?.slice() ?? []
    const position = to.at(-1)! + Number(placement === 'after') - Number(siblings && index < to.at(-1)!)
    result.splice(inside ? 0 : position, 0, source)
    return replaceGroup(next, [...path, section, 0], result, retain)
}
