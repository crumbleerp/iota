/** Color picker coordinates and public display options. */
export declare namespace Color {
    /** Normalized plane coordinates and vertical rail position. */
    interface Point {
        x: number
        y: number
        z: number
    }
    /** Models accepted by the picker. */
    type Format = 'hex' | 'rgb' | 'hsl' | 'oklch' | 'lab' | 'cmyk'
    /** Reference gamut for the boundary on wide color planes. */
    type Gamut = 'srgb' | 'display-p3'
}
