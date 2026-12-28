import { nextTick, ref, watch, type Ref } from 'vue'
import { COLLAPSIBLE_FEATHER } from '../components/element/collapsible/Collapsible.const'
import { BLUR } from '../components/element/transition/Transition.const'
import { useMotion } from './useMotion'

/** Keep a collapsing panel mounted until its measured height reaches zero.
 * @param panel Disclosure element to measure.
 * @param body Content inside the panel surface.
 * @param expanded Read the current open state.
 * @param layoutId Optional flow boundary around a decorated disclosure.
 * @returns Mount retention for the outgoing content.
 */
export function useDisclosure(panel: Readonly<Ref<HTMLElement | null>>, body: Readonly<Ref<HTMLElement | null>>, expanded: () => boolean | undefined, layoutId: () => string | undefined): Ref<{ retained?: boolean }> {
    const { animate, reduced } = useMotion()
    const state = ref<{ retained?: boolean }>({})
    let fade: Animation | undefined
    let edge: Animation | undefined
    let motion: Animation | undefined
    let boundary: Animation | undefined

    const methods = {
        createMask(content?: HTMLElement | null) {
            const radius = content && parseFloat(getComputedStyle(content).borderBottomLeftRadius)
            if (!radius) return `linear-gradient(black calc(100% - ${COLLAPSIBLE_FEATHER}px), transparent)`

            // Each contour adds an equal step of alpha while preserving the corner radius.
            const contours = Array.from({ length: COLLAPSIBLE_FEATHER }, (_, offset) =>
                `<rect width="100%" height="200%" y="-100%" rx="${radius}" transform="translate(0 -${offset})" opacity="${1 / (COLLAPSIBLE_FEATHER - offset)}"/>`,
            )
            const svg = `<svg xmlns="http://www.w3.org/2000/svg">${contours.join('')}</svg>`
            return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
        },
        async resize(open: boolean) {
            const element = panel.value
            if (!element) return
            const height = element.getBoundingClientRect().height
            const surface = getComputedStyle(element)
            const opacity = surface.opacity
            const maskSize = edge ? surface.maskSize : undefined
            edge?.cancel()
            edge = undefined
            const style = fade && body.value && getComputedStyle(body.value)
            const initial = open ? BLUR.enter : BLUR.visible
            const from = style ? { opacity: style.opacity, filter: style.filter } : initial
            fade?.cancel()
            fade = undefined
            motion?.cancel()
            boundary?.cancel()
            state.value.retained = !open || undefined
            await nextTick()
            if (!!expanded() !== open) return
            if (reduced.value) {
                state.value.retained = undefined
                return
            }
            if (body.value) {
                fade = animate(body.value, [from, open ? BLUR.visible : BLUR.leave], {
                    ...BLUR.resolveTiming(body.value), delay: open && !style ? 65 : 0, fill: open ? 'backwards' : 'forwards',
                })
            }
            const soft = '100% 100%'
            const clear = `100% calc(100% + ${COLLAPSIBLE_FEATHER}px)`
            const maskImage = methods.createMask(body.value?.parentElement)
            const initialSize = open ? soft : clear
            edge = animate(element, [
                { maskImage, maskSize: maskSize ?? initialSize },
                { maskImage, maskSize: open ? clear : soft },
            ], {
                duration: open ? 100 : 65, delay: open ? 135 : 0,
                easing: 'ease-out', fill: 'both',
            })
            // Keep the shell free to overshoot while adjacent rows stop at the resting height.
            const id = layoutId()
            const frame = id ? document.getElementById(id) : element.parentElement
            if (open && frame) {
                const maxHeight = `${frame.getBoundingClientRect().height}px`
                boundary = animate(frame, [{ maxHeight }, { maxHeight }])
            }
            const transition = animate(element, [
                { height: `${height}px`, opacity },
                { height: `${open ? element.scrollHeight : 0}px`, opacity: Number(open) },
            ])
            motion = transition
            if (transition) await Promise.allSettled([transition.finished])
            if (motion !== transition) return
            boundary?.cancel()
            boundary = undefined
            edge?.cancel()
            edge = undefined
            fade?.cancel()
            fade = undefined
            state.value.retained = undefined
        },
    }
    watch(() => !!expanded(), methods.resize)
    return state
}
