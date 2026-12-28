import { describe, expect, it } from 'vitest'
import { createSearch } from '../src/runtime/components/form/select/Select.utils'

describe('Select search', () => {
    it('finds a typo, ignores diacritics and preserves the option reference', () => {
        const dashboard = { label: 'Dashboard', id: 0 }
        const search = createSearch([dashboard, 'Café', 'Activity'], ['label'])
        expect(search('dashbord')[0]?.[0]).toBe(dashboard)
        expect(search('cafe')).toEqual([['Café']])
        expect(search('zzz')).toEqual([])
    })

    it('keeps group order and removes empty sections and dangling separators', () => {
        const header = { type: 'label' as const, label: 'Projects' }
        const separator = { type: 'separator' as const }
        const search = createSearch([[header, 'Dashboard', separator, 'Catalog'], ['Settings']], ['label'])
        expect(search('dash')).toEqual([[header, 'Dashboard']])
        expect(search('catalog')).toEqual([['Catalog']])
        expect(search('projects')).toEqual([])
    })

    it('searches nested keys and array fields without mutating the source', () => {
        const items = [{ label: 'Catalog', region: { names: ['Paris', 'London'] } }, { label: 'Dashboard' }]
        const search = createSearch(items, ['label', 'region.names'])
        expect(search('london')).toEqual([[items[0]]])
        expect(items).toHaveLength(2)
    })
})
