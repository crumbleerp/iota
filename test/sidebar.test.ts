import { describe, expect, it } from 'vitest'
import { SIDEBAR_SIZE } from '../src/runtime/components/navigation/sidebar/Sidebar.const'
import { sidebarLimit } from '../src/runtime/components/navigation/sidebar/Sidebar.utils'

describe('Sidebar sizing', () => {
    const { min, max, width } = SIDEBAR_SIZE
    it('keeps the default width through hydration on desktop', () => {
        for (const available of [0, 1440]) {
            expect(Math.min(width, sidebarLimit(available, min, max))).toBe(width)
        }
    })

    it('reserves content space once measured and respects both bounds', () => {
        expect(sidebarLimit(500, min, max)).toBe(292)
        expect(sidebarLimit(300, min, max)).toBe(min)
        expect(sidebarLimit(1440, min, max)).toBe(max)
    })
})
