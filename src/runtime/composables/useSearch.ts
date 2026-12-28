import { get } from '@nuxt/ui/utils'
import Fuse from 'fuse.js'

/** Index a section once and return matching options in relevance order. */
export function createSearchIndex<T>(items: T[], fields: string[]): (term: string) => T[] {
    const index = new Fuse(items.map(item => ({
        item,
        values: typeof item === 'object' && item
            ? fields.flatMap(field => get(item, field) ?? []).map(String)
            : [String(item)],
    })), { keys: ['values'], ignoreLocation: true, ignoreDiacritics: true, threshold: 0.36 })
    return term => index.search(term).map(match => match.item.item)
}
