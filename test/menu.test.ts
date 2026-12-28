import { describe, expect, it } from 'vitest'
import { moveItem } from '../src/runtime/components/navigation/menu/Menu.utils'
import type { Menu } from '../src/runtime/components/navigation/menu/Menu.types'

const source = { label: 'Settings', drag: { move: true } }
const destination = { label: 'Activity', drag: { move: false, into: true } }
const inside: Menu.Transfer = { from: [0, 0], to: [0, 1], placement: 'inside' }

describe('Menu drag permissions', () => {
    it('nests into a stationary row without mutating either input', () => {
        const tree = [source, destination]
        const next = moveItem(tree, inside, {})
        expect(next).toEqual([{ ...destination, children: [source] }])
        expect(tree).toEqual([source, { label: 'Activity', drag: { move: false, into: true } }])
        expect(moveItem(next, { from: [0, 0, 0, 0], to: [0, 0], placement: 'after' }, { move: true }))
            .toEqual([{ ...destination, children: [] }, source])
    })

    it('rejects cycles, locked sources and destinations without opt-in', () => {
        expect(moveItem([source, {}], inside, { move: true })).toBeUndefined()
        expect(moveItem([destination, destination], inside, { move: true })).toBeUndefined()
        expect(moveItem([{ ...source, children: [destination] }], { ...inside, to: [0, 0, 0, 0] }, {})).toBeUndefined()
        expect(moveItem([source, { ...destination, disabled: true }], inside, {})).toBeUndefined()
    })

    it('preserves grouping and prepends to the first child group', () => {
        const branch = { ...destination, children: [[{ label: 'First' }], [{ label: 'Last' }]] }
        expect(moveItem([[source, branch]], inside, {})).toEqual([[{ ...destination, children: [[source, { label: 'First' }], [{ label: 'Last' }]] }]])
    })

    it.each(['before', 'after'] as const)('moves between open branches %s a child', placement => {
        const left = { ...destination, children: [source] }
        const right = { ...destination, children: [{ label: 'A' }, { label: 'B' }] }
        const action = { from: [0, 0, 0, 0], to: [0, 1, 0, Number(placement === 'before')], placement }
        expect(moveItem([left, right], action, {})).toEqual([
            { ...left, children: [] }, { ...right, children: [right.children[0], source, right.children[1]] },
        ])
        expect(moveItem([left, { ...right, drag: { into: false } }], action, { move: true })).toBeUndefined()
        expect(moveItem([left, { ...right, disabled: true }], action, { into: true })).toBeUndefined()
        expect(left.children).toEqual([source])
    })

    it('moves a child to the first slot on its own parent', () => {
        const branch = { ...destination, children: [{ label: 'First' }, source] }
        expect(moveItem([branch], { from: [0, 0, 0, 1], to: [0, 0], placement: 'inside' }, {}))
            .toEqual([{ ...destination, children: [source, { label: 'First' }] }])
    })

    it('uses component defaults only at the top level', () => {
        const items = [{ label: 'First' }, { label: 'Last' }]
        expect(moveItem(items, { ...inside, placement: 'after' }, { move: true })).toEqual(items.toReversed())
        expect(moveItem([{ children: items }], { from: [0, 0, 0, 0], to: [0, 0, 0, 1], placement: 'after' }, { move: true })).toBeUndefined()
    })
})
