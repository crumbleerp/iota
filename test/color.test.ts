import { describe, expect, it } from 'vitest'
import colors from '../src/runtime/components/form/color-picker/ColorPicker.utils'

describe('ColorPicker OKLCH', () => {
    it.each(['#000000', '#FFFFFF', '#808080', '#A78BFA', '#FF8800', '#00FF00'])('round-trips %s through CSS', hex => {
        const value = colors.format(hex, 'oklch')
        expect(value).toMatch(/^oklch\(/)
        expect(colors.read(value)).toBe(hex)
    })

    it('preserves the original Aster value until the user edits it', () => {
        const aster = 'oklch(70.2% 0.183 293.541)'
        expect(colors.read(aster)).toBe('#A684FF')
        expect(colors.resolve(aster, 'oklch')).toBe(aster)
    })

    it('does not silently turn an invalid value into black', () => {
        expect(colors.read('oklch(invalid)')).toBeUndefined()
    })
})

describe('ColorPicker planes', () => {
    it.each(['hex', 'rgb', 'hsl', 'cmyk', 'lab', 'oklch'] as const)('round-trips %s coordinates', format => {
        const point = colors.locate('#A78BFA', format)
        expect(colors.read(colors.sample(point, format))).toBe('#A78BFA')
    })

    it('keeps out-of-gamut chroma selectable', () => {
        expect(colors.sample({ x: 1, y: 0.5, z: 0.25 }, 'oklch')).toBe('oklch(50% 0.4 90)')
    })
})
