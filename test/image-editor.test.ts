import { describe, expect, it } from 'vitest'
import editor from '../src/runtime/components/form/image-editor/ImageEditor.utils'

const source = { naturalWidth: 1200, naturalHeight: 800 }

describe('ImageEditor', () => {
    it('keeps the source point under the pinch midpoint and limits zoom', () => {
        const edit = editor.create()
        editor.zoom(edit, 2, 0.2, -0.1)
        expect(edit.tx).toBeCloseTo(-0.2)
        expect(edit.ty).toBeCloseTo(0.1)
        editor.zoom(edit, 8, 0.2, -0.1)
        expect(edit.zoom).toBe(4)
        expect((0.2 - edit.tx) / edit.zoom).toBeCloseTo(0.2)
    })

    it('limits the long edge without upscaling', () => {
        const edit = editor.create()
        expect(editor.output(source, edit, { max: 2048 })).toEqual({ width: 1200, height: 800 })
        edit.turns = 1
        expect(editor.output(source, edit, { max: 600 })).toEqual({ width: 400, height: 600 })
    })

    it('locks explicit dimensions and crops avatars to a square', () => {
        const edit = editor.create()
        const output = { width: 900, height: 500 }
        expect(editor.output(source, edit, output)).toEqual(output)
        expect(editor.output(source, edit, output, true)).toEqual({ width: 500, height: 500 })
        edit.zoom = 2
        expect(editor.output(source, edit, { max: 2048 }, true)).toEqual({ width: 400, height: 400 })
    })

    it('constrains movement on the rotated image axes', () => {
        const edit = { ...editor.create(), turns: 1, tx: 10, ty: -10 }
        editor.clamp(source, edit, editor.frame(400, 400, 1))
        expect(edit.tx).toBeCloseTo(0)
        expect(edit.ty).toBeCloseTo(-0.25)
    })
})
