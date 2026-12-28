import { colordx, extend } from '@colordx/core'
import cmyk from '@colordx/core/plugins/cmyk'
import hsv from '@colordx/core/plugins/hsv'
import lab from '@colordx/core/plugins/lab'
import p3 from '@colordx/core/plugins/p3'
import type { Color } from './ColorPicker.types'

extend([cmyk, hsv, lab, p3])

const COLOR_FORMATS = { hex: 'HEX', rgb: 'RGB', hsl: 'HSL', lab: 'Lab', cmyk: 'CMYK', oklch: 'OKLCH' } as const

/** Convert only at the display boundary so changing format never quantizes the source. */
const colors = {
    formats: COLOR_FORMATS,
    parse(value: string): ReturnType<typeof colordx> {
        return colordx(value.trim().replace(/^cmyk\(/i, 'device-cmyk('))
    },
    read(value: string): string | undefined {
        const color = colors.parse(value)
        return color.isValid() ? color.toHex().toUpperCase() : undefined
    },
    resolve(value: string, format: Color.Format): string | undefined {
        if (!colors.parse(value).isValid()) return
        if (value.trim().toLowerCase().startsWith(`${format }(`)) return value
        return colors.format(value, format)
    },
    format(value: string, format: Color.Format): string {
        const color = colors.parse(value)
        switch (format) {
        case 'hex': return color.toHex().toUpperCase()
        case 'rgb': return color.toRgbString()
        case 'hsl': return color.toHslString(4)
        case 'cmyk': return color.toCmykString(4).replace('device-', '')
        case 'lab': return color.toLabString(5)
        case 'oklch': return color.toOklchString(6)
        }
    },
    locate(value: string, format: Color.Format, hue = 0): Color.Point {
        const color = colors.parse(value)
        if (format === 'lab') {
            const { l, a, b } = color.toLab(6)
            return { x: (a + 125) / 250, y: (125 - b) / 250, z: 1 - l / 100 }
        }
        if (format === 'oklch') {
            const { l, c, h } = color.toOklch(8)
            return { x: c / 0.4, y: 1 - l, z: c ? h / 360 : hue }
        }
        const channels = format === 'hsl' ? color.toHsl(6) : color.toHsv(6)
        return { x: channels.s / 100, y: 1 - ('l' in channels ? channels.l : channels.v) / 100, z: channels.s ? channels.h / 360 : hue }
    },
    sample({ x, y, z }: Color.Point, format: Color.Format): string {
        if (format === 'lab') return `lab(${ +(100 - z * 100).toFixed(4) }% ${ +(x * 250 - 125).toFixed(4) } ${ +(125 - y * 250).toFixed(4) })`
        if (format === 'oklch') return `oklch(${ +(100 - y * 100).toFixed(4) }% ${ +(x * 0.4).toFixed(6) } ${ +(z * 360).toFixed(4) })`
        if (format === 'hsl') return `hsl(${ +(z * 360).toFixed(4) } ${ +(x * 100).toFixed(4) }% ${ +(100 - y * 100).toFixed(4) }%)`
        const { r, g, b } = colordx({ h: z * 360, s: x * 100, v: 100 - y * 100 }).toRgb(5)
        return `rgb(${r} ${g} ${b})`
    },
}

/** Conversions shared by the standalone picker and its consumers. */
export default colors
