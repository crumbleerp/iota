import { resolveSeed, useMotion } from '../../../composables/useMotion'
import { BLUR } from '../../element/transition/Transition.const'
import type { Menu } from './Menu.types'

/** Paint contiguous selections in viewport coordinates, independently of the row contents.
 * @param origin Local press coordinates for the activated item.
 */
export function useRanges(origin: (item?: HTMLElement) => { x: number, y: number } | undefined): {
    update: (viewport: HTMLElement, items: HTMLElement[], animate: boolean) => void
    reset: () => void
    } {
    const motion = useMotion()
    let surfaces: { element: HTMLElement, range: Menu.Range }[] = []
    let ranges: Menu.Range[] = []
    let revision = 0

    const methods = {
        clear() {
            revision++
            for (const { element } of surfaces) {
                for (const animation of element.getAnimations()) animation.cancel()
                element.remove()
            }
            surfaces = []
        },
        reset() {
            methods.clear()
            for (const range of ranges) {
                for (const item of range.items) delete item.dataset.range
            }
            ranges = []
        },
        measure(viewport: HTMLElement, items: HTMLElement[]) {
            const parent = viewport.getBoundingClientRect()
            const result: Menu.Range[] = []
            for (const item of items) {
                const group = item.closest<HTMLElement>('.menu-group')
                if (!group) continue
                const rect = item.getBoundingClientRect()
                if (!rect.width || !rect.height) continue
                const horizontal = group.classList.contains('menu-horizontal')
                const x = Math.round(rect.left - parent.left + viewport.scrollLeft - viewport.clientLeft)
                const y = Math.round(rect.top - parent.top + viewport.scrollTop - viewport.clientTop)
                const start = horizontal ? x : y
                const end = start + (horizontal ? rect.width : rect.height)
                const cross = horizontal ? y : x
                const size = horizontal ? rect.height : rect.width
                delete item.dataset.range
                const style = getComputedStyle(item)
                const color = style.backgroundColor
                const shadow = style.boxShadow
                const radius = style.borderTopLeftRadius
                const prior = result.at(-1)
                const gap = parseFloat(getComputedStyle(group)[horizontal ? 'columnGap' : 'rowGap'])
                if (prior?.group === group && prior.color === color && prior.cross === cross && prior.size === size
                    && Math.abs(Math.max(start - prior.end, prior.start - end) - gap) < 1) {
                    prior.start = Math.min(prior.start, start)
                    prior.end = Math.max(prior.end, end)
                    prior.items.push(item)
                } else {
                    result.push({ group, items: [item], start, end, cross, size, horizontal, color, shadow, radius })
                }
            }
            return result
        },
        frame(range: Menu.Range, seed = false) {
            const length = range.end - range.start
            const width = range.horizontal ? length : range.size
            const height = range.horizontal ? range.size : length
            const left = range.horizontal ? range.start : range.cross
            const top = range.horizontal ? range.cross : range.start
            const circle = seed ? resolveSeed(width, height, range.items.length === 1 ? origin(range.items[0]) : undefined) : undefined
            return {
                left: `${left + (circle?.left ?? 0)}px`,
                top: `${top + (circle?.top ?? 0)}px`,
                width: `${circle?.diameter ?? width}px`,
                height: `${circle?.diameter ?? height}px`,
                borderRadius: circle ? `${circle.diameter / 2}px` : range.radius,
            }
        },
        sample({ element, range }: typeof surfaces[number]): Menu.Range {
            const style = getComputedStyle(element)
            const start = parseFloat(range.horizontal ? style.left : style.top)
            return {
                ...range, start, end: start + parseFloat(range.horizontal ? style.width : style.height),
                cross: parseFloat(range.horizontal ? style.top : style.left),
                size: parseFloat(range.horizontal ? style.height : style.width),
                opacity: style.opacity, filter: style.filter, radius: style.borderRadius,
            }
        },
        overlaps(range: Menu.Range, other: Menu.Range) {
            return range.group === other.group && range.items.some(item => other.items.includes(item))
        },
        partition(range: Menu.Range, peers: Menu.Range[], index: number) {
            if (peers.length === 1) return range
            const before = peers[index - 1]
            const after = peers[index + 1]
            const peer = peers[index]!
            const radius = parseFloat(range.radius)
            return {
                ...range,
                items: range.items.filter(item => peer.items.includes(item)),
                start: before ? (before.end + peer.start) / 2 - radius : range.start,
                end: after ? (after.start + peer.end) / 2 + radius : range.end,
            }
        },
        paint(viewport: HTMLElement, range: Menu.Range) {
            const element = document.createElement('span')
            element.setAttribute('aria-hidden', 'true')
            element.className = 'menu-range'
            Object.assign(element.style, methods.frame(range), { backgroundColor: range.color, boxShadow: range.shadow })
            viewport.append(element)
            surfaces.push({ element, range })
            return element
        },
        move(viewport: HTMLElement, from?: Menu.Range, to?: Menu.Range) {
            const range = to ?? from!
            const element = methods.paint(viewport, range)
            const start = methods.frame(from ?? range, !from)
            const end = methods.frame(to ?? range, !to)
            const animation = motion.animate(element, [start, end], { duration: 300 })
            const initial = from ? { opacity: from.opacity ?? '1', filter: from.filter ?? 'none' } : BLUR.enter
            if (!to || !from || initial.opacity !== '1') {
                motion.animate(element, to
                    ? [initial, { ...BLUR.visible, offset: 0.55 }, BLUR.visible]
                    : [initial, { ...initial, offset: 0.32 }, BLUR.leave], { duration: 300, easing: 'ease-in-out', fill: 'forwards' })
            }
            return animation
        },
        update(viewport: HTMLElement, items: HTMLElement[], animate: boolean) {
            const next = methods.measure(viewport, items)
            const same = next.length === ranges.length && next.every((range, index) => {
                const prior = ranges[index]!
                return range.group === prior.group && range.shadow === prior.shadow && range.radius === prior.radius
                    && range.horizontal === prior.horizontal && range.start === prior.start && range.end === prior.end && range.cross === prior.cross && range.size === prior.size
                    && range.color === prior.color && range.items.length === prior.items.length && range.items.every((item, i) => item === prior.items[i])
            })
            for (const range of next) {
                for (const item of range.items) item.dataset.range = ''
            }
            if (same) return
            const previous = surfaces.map(methods.sample)
            methods.clear()
            for (const range of ranges) {
                for (const item of range.items) {
                    if (!items.includes(item)) delete item.dataset.range
                }
            }
            ranges = next
            if (!animate || motion.reduced.value) {
                for (const range of next) methods.paint(viewport, range)
                return
            }
            const token = revision
            let last: Animation | undefined
            for (const range of next) {
                const sources = previous.filter(other => methods.overlaps(range, other)).sort((a, b) => a.start - b.start)
                if (!sources.length) last = methods.move(viewport, undefined, range)
                for (const [index, source] of sources.entries()) {
                    const targets = next.filter(other => methods.overlaps(source, other)).sort((a, b) => a.start - b.start)
                    last = methods.move(viewport, methods.partition(source, targets, targets.indexOf(range)), methods.partition(range, sources, index))
                }
            }
            for (const range of previous) {
                if (!next.some(other => methods.overlaps(range, other))) last = methods.move(viewport, range)
            }
            const finish = () => {
                if (revision !== token) return
                methods.clear()
                for (const range of next) methods.paint(viewport, range)
            }
            if (last) {
                last.onfinish = finish
                last.oncancel = finish
            }
        },
    }
    return { update: methods.update, reset: methods.reset }
}
