import { BADGE_EXIT } from './Badge.const'

/** Geometry in CSS pixels relative to the badge surface. */
export namespace Curtain {
    /** Position in the local plane. */
    export interface Point { x: number, y: number }
    /** Clockwise corner radii starting at the top left. */
    export interface Bounds { width: number, height: number, radii: number[] }
}

const methods = {
    mix(a: Curtain.Point, b: Curtain.Point, t: number): Curtain.Point {
        return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
    },
    contains(p: Curtain.Point, box: Curtain.Bounds, inset = 0): boolean {
        const { width, height, radii } = box
        const left = p.x < width / 2
        const top = p.y < height / 2
        const radius = Math.max(inset, radii[top ? Number(!left) : 2 + Number(left)]!)
        return Math.hypot(Math.max(0, radius - (left ? p.x : width - p.x)), Math.max(0, radius - (top ? p.y : height - p.y))) <= radius - inset
    },
    cross(a: Curtain.Point, b: Curtain.Point, box: Curtain.Bounds, inset = 0): Curtain.Point {
        let start = 0
        let end = 1
        for (let i = 0; i < 16; i++) {
            const t = (start + end) / 2
            if (methods.contains(methods.mix(a, b, t), box, inset)) end = t
            else start = t
        }
        return methods.mix(a, b, end)
    },
    smooth(value: number): number {
        const t = Math.max(0, Math.min(1, value))
        return t * t * (3 - 2 * t)
    },
    polygon(points: Curtain.Point[]): string {
        return `polygon(${ points.map(p => `${p.x.toFixed(2) }px ${ p.y.toFixed(2) }px`).join(',') })`
    },
    outline({ width, height, radii }: Curtain.Bounds): Curtain.Point[] {
        const points: Curtain.Point[] = []
        for (const [index, radius] of radii.entries()) {
            for (let i = 0; i <= 12; i++) {
                const angle = (index - 2 + i / 12) * Math.PI / 2
                points.push({
                    x: (index === 0 || index === 3 ? radius : width - radius) + radius * Math.cos(angle),
                    y: (index < 2 ? radius : height - radius) + radius * Math.sin(angle),
                })
            }
        }
        return points
    },
    clip(points: Curtain.Point[], a: Curtain.Point, b: Curtain.Point): Curtain.Point[] {
        const result: Curtain.Point[] = []
        let previous = points[points.length - 1]!
        let distance = methods.side(previous, a, b)
        for (const point of points) {
            const next = methods.side(point, a, b)
            if ((distance > 0) !== (next > 0)) result.push(methods.mix(previous, point, distance / (distance - next)))
            if (next >= 0) result.push(point)
            previous = point
            distance = next
        }
        return result
    },
    side(p: Curtain.Point, a: Curtain.Point, b: Curtain.Point): number {
        return (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)
    },
    sample(points: Curtain.Point[]): Curtain.Point[] {
        const lengths = [0]
        for (const [i, p] of points.entries()) {
            const next = points[(i + 1) % points.length]!
            lengths.push(lengths[i]! + Math.hypot(p.x - next.x, p.y - next.y))
        }
        let j = 0
        return Array.from({ length: 128 }, (_, i) => {
            const distance = i * lengths[points.length]! / 128
            while (j < points.length - 1 && lengths[j + 1]! <= distance) j++
            return methods.mix(points[j]!, points[(j + 1) % points.length]!, (distance - lengths[j]!) / (lengths[j + 1]! - lengths[j]! || 1))
        })
    },
    round(points: Curtain.Point[], spread: number): Curtain.Point[] {
        return points.map((_, i) => {
            let x = 0
            let y = 0
            for (let j = -spread; j <= spread; j++) {
                const point = points[(i + j + points.length) % points.length]!
                const weight = (spread + 1 - Math.abs(j)) / (spread + 1) ** 2
                x += point.x * weight
                y += point.y * weight
            }
            return { x, y }
        })
    },
    collapse(box: Curtain.Bounds, edge: Curtain.Point[], opacity: number): Keyframe[] {
        let shape = methods.outline(box)
        for (let i = 1; i < edge.length; i++) {
            shape = methods.clip(shape, edge[i - 1]!, edge[i]!)
            if (shape.length < 3) return []
        }
        const points = methods.sample(shape)
        return BADGE_EXIT.map(frame => ({
            offset: frame.offset,
            opacity: frame.opacity * opacity,
            transform: `scale(${ frame.scale })`,
            clipPath: methods.polygon(methods.round(points, frame.spread)),
        }))
    },
}

/** Resolve the entry ray and round the visible intersection on release. */
export default methods
