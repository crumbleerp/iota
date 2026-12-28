import { describe, expect, it } from 'vitest'
import { resolveSelection } from '../src/runtime/composables/useSelection'

describe('Toggle selection', () => {
    it('clears a single value and preserves the Menu empty key', () => {
        expect(resolveSelection(0, 0, false, true, true)).toBeUndefined()
        expect(resolveSelection('left', 'left', false, true, true, '')).toBe('')
        expect(resolveSelection('left', 'right', false, true, false)).toBe('right')
    })

    it('preserves numeric keys and leaves the input array untouched', () => {
        const original = [0, 2]
        expect(resolveSelection(original, 1, true, true, false)).toEqual([0, 2, 1])
        expect(resolveSelection(original, 0, true, true, true)).toEqual([2])
        expect(resolveSelection([0], 0, true, true, true)).toEqual([])
        expect(original).toEqual([0, 2])
    })
})
