<script setup lang="ts">
    import { useMotion } from '../../../composables/useMotion'
    import recipe from '../../navigation/menu/Menu.theme'
    import theme from './MenuRow.theme'
    import type { Menu } from '../../navigation/menu/Menu.types'

    const props = defineProps<{
        tree: Menu.Tree
        path: number[]
        accept?: boolean
        enabled: boolean
        structural?: boolean
        disabled?: boolean
        horizontal: boolean
        index: number
    }>()
    const emit = defineEmits<{ grab: [] }>()
    const motion = useMotion()
    const row = useTemplateRef<HTMLElement>('row')
    const state = ref<{ pointer?: number, target?: number }>({})
    let zones: { node: HTMLElement, control: HTMLElement, rect: DOMRect, path: number[] }[] = []
    let spacer: HTMLElement | undefined
    let zone: HTMLElement | undefined
    let transfer: Menu.Transfer | undefined
    let bounds: DOMRect | undefined
    const spring = {
        x: { position: 0, velocity: 0, target: 0 },
        y: { position: 0, velocity: 0, target: 0 },
        time: 0, frame: 0, delta: 0,
    }
    const pointer = { start: 0, y: 0, time: 0, fast: false }
    const scroll = { frame: 0, time: 0, offset: 0, containers: [] as Element[] }
    let gesture: PointerEvent | undefined
    let menu: Element | undefined
    const MENU_ACTIVE = ':scope > :is(.menu-current, [data-secondary-active]), :scope > span > :is(.menu-current, [data-secondary-active])'
    const MENU_EDGE = 48
    const MENU_HOLD = 180
    const MENU_SLOP = 8
    let grip = 0
    let rest: ReturnType<typeof setTimeout> | undefined
    let origin = 0
    let start = 0
    let dragged = false
    let entries: { node: HTMLElement, position: number, size: number }[] = []
    const methods = {
        resolveTransfer(target: number): Menu.Transfer {
            return {
                from: props.path, to: props.path.with(-1, target),
                placement: target > props.index ? 'after' : 'before',
            }
        },
        mark(node?: HTMLElement) {
            zone?.removeAttribute('data-drop')
            zone = node
            if (zone) zone.dataset.drop = 'inside'
        },
        locate(event: PointerEvent): Menu.Transfer | undefined {
            if (!bounds) return
            const { clientX, clientY } = event
            if (props.horizontal) {
                const hit = zones.find(({ node, rect }) => node.hasAttribute('data-accept')
                    && clientY >= rect.top && clientY <= rect.bottom
                    && clientX >= rect.left + rect.width * 0.2 && clientX <= rect.right - rect.width * 0.2)
                if (hit) return { from: props.path, to: hit.path, placement: 'inside' }
                return
            }
            if (!spacer) return
            if (clientX < bounds.left || clientX > bounds.right) return transfer
            // Resolve gaps from the original row geometry, independent of the previous pointer sample.
            const y = clientY + scroll.offset
            if (y >= origin && y < origin + spacer.offsetHeight) return methods.resolveTransfer(props.index)
            const hit = zones.find(({ rect }) => clientY < rect.bottom)
            if (!hit) {
                const last = zones.findLast(({ path }) => path.length === 2)
                if (last && y > origin) return { from: props.path, to: last.path, placement: 'after' }
                return methods.resolveTransfer(props.index)
            }
            const { node, rect, path } = hit
            const offset = (clientY - rect.top) / rect.height
            const parent = node.parentElement?.closest('[data-sort-row]')
            const sibling = node.parentElement === row.value?.parentElement
            if (parent && !sibling && !parent.hasAttribute('data-accept')) return transfer
            if (node.hasAttribute('data-accept') && offset >= 0.2 && offset <= 0.8) {
                return { from: props.path, to: path, placement: 'inside' }
            }
            // At the boundary between two branches the indentation selects the previous child slot.
            if (node.contains(row.value) && offset >= 0 && offset < 0.2) {
                const previous = node.previousElementSibling
                const last = zones.findLast(child => previous?.contains(child.node) && child.node.parentElement?.closest('[data-sort-row]') === previous)
                if (previous?.hasAttribute('data-accept') && last && clientX >= last.rect.left) {
                    return { from: props.path, to: last.path, placement: 'after' }
                }
            }
            return { from: props.path, to: path, placement: offset < 0.5 ? 'before' : 'after' }
        },
        lift(node: HTMLElement) {
            const rect = node.getBoundingClientRect()
            origin = rect.top
            spacer = document.createElement('div')
            spacer.setAttribute('aria-hidden', 'true')
            spacer.style.flex = `0 0 ${rect.height}px`
            node.before(spacer)
            Object.assign(node.style, { position: 'fixed', top: `${rect.top}px`, left: `${rect.left}px`, right: `${document.documentElement.clientWidth - rect.right}px` })
        },
        restore() {
            methods.mark()
            clearTimeout(rest)
            cancelAnimationFrame(scroll.frame)
            Object.assign(scroll, { frame: 0, time: 0, offset: 0, containers: [] })
            gesture = undefined
            cancelAnimationFrame(spring.frame)
            spring.frame = 0
            if (row.value) {
                row.value.style.removeProperty('--menu-inset')
                const active = row.value.querySelector<HTMLElement>(MENU_ACTIVE)
                active?.style.removeProperty('transform')
                active?.querySelector<HTMLElement>(':scope > [data-slot="label"]')?.style.removeProperty('transform')
                for (const animation of row.value.getAnimations()) {
                    if (animation.id === 'menu-grip' || animation.id === 'menu-cross') animation.cancel()
                }
            }
            if (!spacer) return
            spacer.remove()
            spacer = undefined
            if (row.value) Object.assign(row.value.style, { position: '', left: '', top: '', right: '', translate: '' })
        },
        preview(action: Menu.Transfer) {
            const anchor = zones.find(({ path }) => path === action.to)?.node ?? entries[action.to.at(-1)!]?.node
            methods.mark(action.placement === 'inside' ? anchor : undefined)
            if (!spacer || !anchor) return
            const list = zone?.querySelector<HTMLElement>('[data-menu] [role="group"]')
            if (zone && !list) {
                const styles = recipe()
                spacer.className = styles.childList()
                const group = document.createElement('div')
                group.className = styles.group()
                group.append(document.createElement('div'))
                spacer.replaceChildren(group)
            }
            else {
                spacer.className = ''
                spacer.replaceChildren()
            }
            const after = action.placement !== 'before'
            if (list ? list.firstChild === spacer : (after ? anchor.nextSibling : anchor.previousSibling) === spacer) return
            const before = zones.map(({ control }) => control.getBoundingClientRect().top)
            if (list) list.prepend(spacer)
            else if (after) anchor.after(spacer)
            else anchor.before(spacer)
            for (const [i, { control }] of zones.entries()) methods.shift(control, 0, before[i])
        },
        measure() {
            if (!row.value?.parentElement) return
            menu = row.value.closest('[data-menu]') ?? undefined
            let parent: Element | null | undefined = row.value.parentElement.closest('[data-sort-row]')
            while (parent?.getAttribute('data-tree') === props.tree.id) {
                menu = parent.closest('[data-menu]') ?? undefined
                parent = parent.parentElement?.closest('[data-sort-row]')
            }
            bounds = menu?.getBoundingClientRect()
            entries = Array.from(row.value.parentElement.querySelectorAll<HTMLElement>(':scope > [data-sort-row]')).map(node => ({
                node, position: props.horizontal ? node.offsetLeft : node.offsetTop,
                size: props.horizontal ? node.offsetWidth : node.offsetHeight,
            }))
        },
        collectScroll() {
            let element = row.value?.parentElement
            while (element) {
                if (element === document.scrollingElement || (element.scrollHeight > element.clientHeight
                    && ['auto', 'scroll'].includes(getComputedStyle(element).overflowY))) scroll.containers.push(element)
                element = element.parentElement
            }
        },
        scroll(time: number) {
            scroll.frame = 0
            if (!gesture || !menu || !bounds) return
            const { clientX, clientY } = gesture
            if (clientX < bounds.left - MENU_EDGE || clientX > bounds.right + MENU_EDGE) return
            const elapsed = scroll.time ? Math.min(32, time - scroll.time) : 16
            scroll.time = time
            for (const container of scroll.containers) {
                const page = container === document.scrollingElement
                const rect = container.getBoundingClientRect()
                const top = Math.max(0, bounds.top, page ? 0 : rect.top)
                const bottom = Math.min(window.innerHeight, bounds.bottom, page ? window.innerHeight : rect.bottom)
                const edge = Math.min(MENU_EDGE, (bottom - top) / 3)
                if (edge <= 0 || clientY < top - edge || clientY > bottom + edge) continue
                const direction = clientY - top < edge ? -1 : 1
                const depth = direction < 0 ? clientY - top : bottom - clientY
                if (depth >= edge || (page && (direction < 0 ? bounds.top >= 0 : bounds.bottom <= window.innerHeight))) continue
                const before = container.scrollTop
                const step = Math.max(1, Math.round(elapsed * 0.55 * (1 - Math.max(0, depth) / edge) ** 2))
                container.scrollBy({ top: direction * step, behavior: 'instant' })
                const moved = container.scrollTop - before
                if (!moved) continue
                scroll.offset += moved
                bounds = menu.getBoundingClientRect()
                for (const zone of zones) {
                    if (container.contains(zone.node)) zone.rect.y -= moved
                }
                methods.drag(gesture)
                return
            }
            scroll.time = 0
        },
        translate(distance: number) {
            return props.horizontal ? `${distance}px 0` : `0 ${distance}px`
        },
        shift(node: HTMLElement, distance: number, origin?: number) {
            if (!node.isConnected) return
            const axis = props.horizontal ? 'left' : 'top'
            const from = origin ?? node.getBoundingClientRect()[axis]
            for (const animation of node.getAnimations()) {
                if (animation.id === 'menu-sort') animation.cancel()
            }
            node.style.translate = distance ? methods.translate(distance) : ''
            const delta = from - node.getBoundingClientRect()[axis]
            if (!delta) return
            const frames: Keyframe[] = [
                { translate: methods.translate(distance + delta) },
                { translate: methods.translate(distance) },
            ]
            if (spacer && row.value && node.getAttribute('aria-expanded') === 'true' && !pointer.fast) {
                motion.animate(row.value, [
                    { opacity: 1 }, { opacity: 0.12, offset: 0.38 }, { opacity: 0.12, offset: 0.62 }, { opacity: 1 },
                ], { id: 'menu-cross' })
            }
            if (spacer && !node.hasAttribute('aria-expanded') && Math.abs(delta) > node.offsetHeight && spacer.offsetHeight > node.offsetHeight) {
                frames.splice(1, 0, { opacity: 0, offset: 0.12 }, { opacity: 0, offset: 0.9 })
            }
            motion.animate(node, frames, { id: 'menu-sort' })
        },
        // Integrate the damped spring in seconds, independently of the display refresh rate.
        advance(axis: typeof spring.x, dt: number) {
            const error = axis.position - axis.target
            const decay = Math.exp(-24 * dt)
            const phase = 26 * dt
            const impulse = (axis.velocity + 24 * error) / 26
            const offset = decay * (error * Math.cos(phase) + impulse * Math.sin(phase))
            axis.velocity = decay * 26 * (impulse * Math.cos(phase) - error * Math.sin(phase)) - 24 * offset
            axis.position = axis.target + offset
            return Math.abs(offset) > 0.02 || Math.abs(axis.velocity) > 0.5
        },
        resolveInset(x: number, y: number) {
            return `${Math.min(0, y)}px ${Math.min(0, -x)}px ${Math.min(0, -y)}px ${Math.min(0, x)}px`
        },
        // Stretch the selected surface around its centre and undo the same matrix on its content.
        resolvePull(width: number, height: number, x: number, y: number) {
            const sx = 1 + Math.abs(x) / Math.max(1, width)
            const sy = 1 + Math.abs(y) / Math.max(1, height)
            return {
                surface: `translate(${x / 2}px, ${y / 2}px) scale(${sx}, ${sy})`,
                content: `scale(${1 / sx}, ${1 / sy}) translate(${-x / 2}px, ${-y / 2}px)`,
            }
        },
        stretch(time: number) {
            const node = row.value
            if (!node) return
            const dt = Math.max(0, (time - spring.time) / 1000)
            const x = methods.advance(spring.x, dt)
            const y = methods.advance(spring.y, dt)
            spring.time = time
            const active = node.querySelector<HTMLElement>(MENU_ACTIVE)
            if (active) {
                const pull = methods.resolvePull(active.offsetWidth, active.offsetHeight, spring.x.position, spring.y.position)
                active.style.transform = pull.surface
                const label = active.querySelector<HTMLElement>(':scope > [data-slot="label"]')
                if (label) label.style.transform = pull.content
            }
            else node.style.setProperty('--menu-inset', methods.resolveInset(spring.x.position, spring.y.position))
            spring.frame = x || y ? requestAnimationFrame(methods.stretch) : 0
        },
        pull(event: PointerEvent, delta: number) {
            if (motion.reduced.value) return
            // Keep a small pull along the travel axis even when the row follows the pointer exactly.
            const x = event.clientX - grip - (props.horizontal ? delta * 0.85 : 0)
            const travel = spacer ? spring.delta : spring.delta - scroll.offset
            const y = event.clientY - pointer.start - (props.horizontal ? 0 : travel * 0.85)
            spring.x.target = 9 * Math.tanh(x / 76)
            spring.y.target = 5 * Math.tanh(y / 54)
            if (!spring.frame) {
                spring.time = performance.now()
                spring.frame = requestAnimationFrame(methods.stretch)
            }
        },
        follow(node: HTMLElement, event: PointerEvent, delta: number) {
            const distance = Math.abs(event.clientY - pointer.y)
            if (distance) {
                const speed = distance / Math.max(1, event.timeStamp - pointer.time)
                pointer.fast = speed > (pointer.fast ? 0.22 : 0.55)
                pointer.y = event.clientY
                pointer.time = event.timeStamp
            }
            const slot = spacer?.getBoundingClientRect()
            const rect = spacer?.firstElementChild?.firstElementChild?.getBoundingClientRect() ?? slot
            if (rect) {
                node.style.left = `${rect.left}px`
                node.style.right = `${document.documentElement.clientWidth - rect.right}px`
            }
            clearTimeout(rest)
            if (!slot) {
                spring.delta = delta
                node.style.translate = methods.translate(delta)
                return
            }
            // Slow gestures track the insertion slot. Only a fast sweep tracks the pointer directly.
            const target = slot.top - origin
            if (!pointer.fast && !scroll.time) {
                methods.place(node, target)
                return
            }
            const top = bounds ? Math.max(bounds.top, Math.min(origin + delta, bounds.bottom - slot.height)) : origin + delta
            methods.place(node, top - origin, true)
            rest = setTimeout(() => {
                pointer.fast = false
                methods.place(node, target)
            }, 90)
        },
        place(node: HTMLElement, delta: number, immediate = false) {
            if (delta === spring.delta && !immediate) return
            const previous = immediate ? 0 : node.getBoundingClientRect().top
            for (const animation of node.getAnimations()) {
                if (animation.id === 'menu-grip') animation.cancel()
            }
            spring.delta = delta
            node.style.translate = methods.translate(delta)
            if (immediate) return
            const offset = previous - origin - delta
            if (offset) motion.animate(node, [
                { transform: `translateY(${offset}px)` },
                { transform: 'none' },
            ], { id: 'menu-grip' })
        },
        recoil(axis: typeof spring.x, time: number) {
            const impulse = (axis.velocity + 19 * axis.position) / 32
            return Math.exp(-19 * time) * (axis.position * Math.cos(32 * time) + impulse * Math.sin(32 * time))
        },
        relax(node: HTMLElement) {
            if (motion.reduced.value) return
            const active = node.querySelector<HTMLElement>(MENU_ACTIVE)
            const options = { id: 'menu-recoil', easing: 'linear' }
            const frames = Array.from({ length: 25 }, (_, index) => {
                const time = index * motion.duration / 24000
                return { x: methods.recoil(spring.x, time), y: methods.recoil(spring.y, time) }
            })
            if (active) {
                const { offsetWidth, offsetHeight } = active
                const pulls = frames.map(({ x, y }) => methods.resolvePull(offsetWidth, offsetHeight, x, y))
                motion.animate(active, pulls.map(({ surface }) => ({ transform: surface })), options)
                const label = active.querySelector<HTMLElement>(':scope > [data-slot="label"]')
                if (label) motion.animate(label, pulls.map(({ content }) => ({ transform: content })), options)
                return
            }
            motion.animate(node, frames.map(({ x, y }, index) => ({
                inset: methods.resolveInset(x, y), opacity: 1 - index / 24,
            })), { ...options, pseudoElement: '::before' })
        },
        settle(node: HTMLElement, from: DOMRect) {
            const rect = node.getBoundingClientRect()
            if (!rect.width) return
            const x = from.left - rect.left + (from.width - rect.width) / 2
            const y = from.top - rect.top
            motion.animate(node, [
                { translate: `${x}px ${y}px`, scale: `${from.width / rect.width} 1` },
                { translate: '0 0', scale: '1 1' },
            ], { id: 'menu-sort' })
        },
        begin(event: PointerEvent) {
            if (props.disabled || !event.isPrimary || event.button !== 0 || !(event.currentTarget instanceof HTMLElement)) return
            if (!(event.target instanceof Element) || event.target.closest('[data-sort-row]') !== row.value) return
            const control = event.target.closest<HTMLElement>('[data-sort-control]')
            if (!control) return
            dragged = false
            if (event.pointerType !== 'touch') control.focus({ preventScroll: true })
            control.setPointerCapture(event.pointerId)
            for (const animation of row.value?.getAnimations({ subtree: true }) ?? []) {
                if (animation.id === 'menu-recoil' || animation.id === 'menu-sort') animation.cancel()
            }
            spring.delta = 0
            for (const axis of [spring.x, spring.y]) Object.assign(axis, { position: 0, velocity: 0, target: 0 })
            Object.assign(pointer, { start: event.clientY, y: event.clientY, time: event.timeStamp, fast: false })
            grip = event.clientX
            start = props.horizontal ? event.clientX : event.clientY
            state.value.pointer = event.pointerId
        },
        touch(event: TouchEvent) {
            if (state.value.pointer === undefined || !event.cancelable) return
            if (event.touches.length !== 1) {
                if (dragged) methods.finish()
                else state.value = {}
                return
            }
            if (dragged) event.preventDefault()
        },
        context(event: MouseEvent) {
            if (state.value.pointer !== undefined && event instanceof PointerEvent && event.pointerType === 'touch') event.preventDefault()
        },
        suppress(event: MouseEvent) {
            if (!dragged || !event.detail || !(event.target instanceof Element) || event.target.closest('[data-sort-row]') !== row.value) return
            event.preventDefault()
            event.stopImmediatePropagation()
            dragged = false
        },
        drag(event: PointerEvent) {
            if (event.pointerId !== state.value.pointer || !row.value) return
            let delta = (props.horizontal ? event.clientX : event.clientY) - start
            if (!dragged) {
                const touch = event.pointerType === 'touch'
                if (Math.abs(delta) < (touch ? MENU_SLOP : 5)) return
                if (touch && (props.horizontal ? Math.abs(event.clientY - pointer.y) > Math.abs(delta) : event.timeStamp - pointer.time < MENU_HOLD)) {
                    state.value = {}
                    return
                }
                if (!props.tree.notify('start', methods.resolveTransfer(props.index))) return
                dragged = true
                methods.measure()
                zones = []
                for (const node of document.querySelectorAll<HTMLElement>('[data-sort-path]')) {
                    if (node.dataset.tree !== props.tree.id || row.value.contains(node) || node.hasAttribute('data-locked')) continue
                    const control = node.querySelector<HTMLElement>('[data-slot="item"]')
                    if (!control?.offsetHeight || control.closest('[inert]')) continue
                    const path = node.dataset.sortPath!.split('/').map(Number)
                    zones.push({ node, control, path, rect: control.getBoundingClientRect() })
                }
                if (!props.horizontal) {
                    // The only expanded branch can itself be the source, which is excluded from zones.
                    if (props.accept || props.path.length > 2 || row.value.querySelector('[data-sort-row]')
                        || zones.some(({ node, path }) => path.length > 2 || node.hasAttribute('data-accept'))) methods.lift(row.value)
                    methods.collectScroll()
                }
                state.value.target = props.index
                emit('grab')
            }
            const source = entries[props.index]
            if (!source) return
            if (!props.horizontal) {
                gesture = event
                if (!scroll.frame) scroll.frame = requestAnimationFrame(methods.scroll)
                delta += scroll.offset
            }
            const direction = Math.sign((entries.at(-1)?.position ?? 0) - (entries[0]?.position ?? 0)) || 1
            if (!spacer) {
                const first = direction > 0 ? entries[0]! : entries.at(-1)!
                const last = direction > 0 ? entries.at(-1)! : entries[0]!
                delta = Math.max(first.position - source.position, Math.min(delta, last.position + last.size - source.position - source.size))
            }
            const edge = source.position + delta + (delta > 0 ? source.size : 0)
            let target = props.index
            const step = Math.sign(delta) * direction
            if (step) {
                for (let i = props.index + step; entries[i]; i += step) {
                    const entry = entries[i]!
                    if (entry.node.hasAttribute('data-locked') || (edge - entry.position - entry.size / 2) * Math.sign(delta) <= 0) break
                    target = i
                }
            }
            const nested = methods.locate(event)
            if (nested) target = props.index
            const action = nested ?? methods.resolveTransfer(target)
            if (action.placement !== transfer?.placement || action.to.join('/') !== transfer.to.join('/')) methods.preview(action)
            transfer = action
            props.tree.notify('move', action)
            if (props.horizontal) row.value.style.translate = methods.translate(delta)
            else methods.follow(row.value, event, spacer ? delta - scroll.offset : delta)
            methods.pull(event, delta)
            if (spacer) return
            if (target === state.value.target) return
            state.value.target = target
            const gap = parseFloat(getComputedStyle(row.value.parentElement!)[props.horizontal ? 'columnGap' : 'rowGap']) || 0
            for (const [i, entry] of entries.entries()) {
                if (i === props.index) continue
                const offset = i >= Math.min(props.index, target) && i <= Math.max(props.index, target) ? Math.sign(props.index - target) : 0
                methods.shift(entry.node, offset * direction * (source.size + gap))
            }
        },
        async finish(request?: Menu.Transfer) {
            const key = row.value?.dataset.sortKey
            const lifted = !!spacer
            const held = state.value.target !== undefined && !props.horizontal ? row.value?.getBoundingClientRect() : undefined
            const positions = zones.map(({ control }) => control.getBoundingClientRect().top)
            const neighbors = zones
            zones = []
            const action = request ?? transfer ?? methods.resolveTransfer(props.index)
            transfer = undefined
            const axis = props.horizontal ? 'left' : 'top'
            const before = entries.map(entry => entry.node.getBoundingClientRect()[axis])
            const focused = document.activeElement instanceof HTMLElement && row.value?.contains(document.activeElement) ? document.activeElement : undefined
            methods.restore()
            state.value = {}
            const committed = request && !props.disabled && props.tree.notify('drop', action)
            if (!committed) props.tree.notify('cancel', action)
            props.tree.notify('end', action)
            await nextTick()
            if (lifted) {
                for (const [i, { control }] of neighbors.entries()) methods.shift(control, 0, positions[i])
                const moved = row.value ?? Array.from(document.querySelectorAll<HTMLElement>('[data-sort-path]'))
                    .find(node => node.dataset.tree === props.tree.id && node.dataset.sortKey === key && !neighbors.some(entry => entry.node === node))
                if (moved && held) {
                    methods.settle(moved, held)
                    methods.relax(moved)
                    if (focused && !focused.isConnected) moved.querySelector<HTMLElement>('[data-sort-control]')?.focus({ preventScroll: true })
                }
            }
            else for (const [i, entry] of entries.entries()) {
                if (dragged && entry.node === row.value) methods.relax(entry.node)
                if (held && entry.node === row.value) {
                    entry.node.style.translate = ''
                    methods.settle(entry.node, held)
                }
                else methods.shift(entry.node, 0, before[i])
            }
            entries = []
            focused?.focus({ preventScroll: true })
        },
        release(event: PointerEvent) {
            if (event.pointerId !== state.value.pointer) return
            const margin = spacer ? MENU_SLOP : 0
            const inside = !bounds || (event.clientX >= bounds.left && event.clientX <= bounds.right
                && event.clientY >= bounds.top - margin && event.clientY <= bounds.bottom + margin)
            if (dragged) {
                const action = methods.locate(event) ?? transfer
                methods.finish(event.type === 'pointerup' && inside ? action : undefined)
            }
            else state.value = {}
        },
        navigate(event: KeyboardEvent) {
            if (event.key === 'Escape' && state.value.target !== undefined) {
                event.preventDefault()
                methods.finish()
                return
            }
            if (props.disabled || event.isComposing || state.value.pointer !== undefined || !row.value) return
            const reverse = getComputedStyle(row.value).direction === 'rtl'
            const keys = props.horizontal ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown']
            const step = keys.indexOf(event.key)
            if (!(event.target instanceof Element) || event.target.closest('[data-sort-row]') !== row.value) return
            if (!event.altKey || !event.target.matches('[data-sort-control]')) return
            if (step < 0 && (props.horizontal || !['ArrowLeft', 'ArrowRight'].includes(event.key))) return
            event.preventDefault()
            event.stopPropagation()
            methods.measure()
            if (step < 0) {
                const inside = event.key === (reverse ? 'ArrowLeft' : 'ArrowRight')
                const to = inside ? props.path.with(-1, props.index - 1) : props.path.slice(0, -2)
                if (!to.length || (inside && !entries[props.index - 1]?.node.hasAttribute('data-accept'))) return
                const action: Menu.Transfer = { from: props.path, to, placement: inside ? 'inside' : 'after' }
                if (props.tree.notify('start', action)) methods.finish(action)
                return
            }
            const target = props.index + (step ? 1 : -1) * (reverse ? -1 : 1)
            const entry = entries[target]
            const action = methods.resolveTransfer(target)
            if (entry && !entry.node.hasAttribute('data-locked') && props.tree.notify('start', action)) methods.finish(action)
        },
    }

    watch(() => props.enabled, enabled => {
        if (!enabled && state.value.pointer !== undefined) methods.finish()
    })
    onBeforeUnmount(() => {
        methods.restore()
        if (state.value.target !== undefined) {
            const action = transfer ?? methods.resolveTransfer(props.index)
            props.tree.notify('cancel', action)
            props.tree.notify('end', action)
        }
        for (const entry of entries) entry.node.style.translate = ''
    })
</script>

<template>
    <slot v-if="!enabled" />
    <div v-else-if="structural" data-sort-row data-locked><slot /></div>
    <div
        v-else ref="row" data-sort-row :data-locked="disabled || undefined"
        :data-tree="tree.id" :data-sort-path="path.join('/')" :data-accept="accept || undefined"
        :class="[theme.row, state.target !== undefined && theme.lifted]"
        @keydown="methods.navigate" @click.capture="methods.suppress"
        @touchmove="methods.touch" @contextmenu="methods.context"
        @pointerdown="methods.begin" @pointermove="methods.drag" @pointerup="methods.release"
        @pointercancel="methods.release" @lostpointercapture="methods.release"
    >
        <slot />
    </div>
</template>
