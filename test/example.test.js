import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import { example } from '../site/app/example.js'

describe('documentation snippets', () => {
    const component = { name: 'Button' }
    const source = 'export const Actions = { render }'
    const render = props => example(h(component, props), component, 'UIButton', source, 'Actions')

    it('retains simple Vue examples', () => {
        expect(render({ label: 'Open' })).toContain('<UIButton label="Open" />')
    })

    it('keeps the story source when serialization would drop a handler', () => {
        expect(render({ onClick: () => true })).toBe(source)
        expect(render({ items: [{ onSelect: () => true }] })).toBe(source)
    })

    it('still generates a binding for controlled examples', () => {
        expect(render({ modelValue: 'Open', 'onUpdate:modelValue': () => true })).toContain('v-model="value"')
    })
})
