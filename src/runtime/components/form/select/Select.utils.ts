import { createSearchIndex } from '../../../composables/useSearch'
import type { SelectMenuItem } from '@nuxt/ui'

const methods = {
    group(items: SelectMenuItem[], fields: string[]) {
        const sections = [{ header: undefined as SelectMenuItem | undefined, rows: [] as SelectMenuItem[] }]
        let rows = sections[0]!.rows
        for (const item of items) {
            if (item && typeof item === 'object' && (item.type === 'label' || item.type === 'separator')) {
                rows = []
                sections.push({ header: item, rows })
                continue
            }
            rows.push(item)
        }
        return sections.map(({ header, rows: options }) => ({ header, index: createSearchIndex(options, fields) }))
    },
}

/** Index each section separately so results keep their labels and original values. */
export function createSearch(items: SelectMenuItem[] | SelectMenuItem[][], fields: string[]): (term: string) => SelectMenuItem[][] {
    const groups: SelectMenuItem[][] = Array.isArray(items[0]) ? items as SelectMenuItem[][] : [items]
    const sections = groups.map(group => methods.group(group, fields))
    return (term: string) => sections.map(group => {
        const rows: SelectMenuItem[] = []
        for (const { header, index } of group) {
            const matches = index(term)
            if (!matches.length) continue
            if (header && typeof header === 'object' && (header.type === 'label' || rows.length)) rows.push(header)
            rows.push(...matches)
        }
        return rows
    }).filter(group => group.length)
}
