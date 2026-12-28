import { EDITOR_PRESETS } from './ImageEditor.const'
import type { Editor } from './ImageEditor.types'

let noise: HTMLCanvasElement | undefined

/** Resolve the same source coordinates for previews, thumbnails and exports. */
const editor = {
    create(): Editor.Edit {
        return {
            zoom: 1, tx: 0, ty: 0, turns: 0, straighten: 0, preset: 'none', intensity: 100,
            exposure: 0, brightness: 0, contrast: 0, saturation: 0, warmth: 0, hue: 0, vignette: 0, blur: 0, grain: 0,
        }
    },
    ratio(image: Editor.Source, edit: Editor.Edit, output: Editor.Output, round?: boolean): number {
        if (round) return 1
        if ('width' in output) return output.width / output.height
        if (edit.ratio) return edit.ratio
        const natural = image.naturalWidth / image.naturalHeight
        return edit.turns % 2 ? 1 / natural : natural
    },
    frame(width: number, height: number, ratio: number, padding = 0): Editor.Frame {
        const w = Math.min(Math.max(1, width - padding * 2), Math.max(1, height - padding * 2) * ratio)
        const h = w / ratio
        return { x: (width - w) / 2, y: (height - h) / 2, w, h }
    },
    zoom(edit: Editor.Edit, value: number, x: number, y: number): void {
        const zoom = Math.max(1, Math.min(4, value))
        const factor = zoom / edit.zoom
        edit.tx = x + (edit.tx - x) * factor
        edit.ty = y + (edit.ty - y) * factor
        edit.zoom = zoom
    },
    angle(edit: Editor.Edit): number {
        return (edit.turns * 90 + edit.straighten) * Math.PI / 180
    },
    scale(image: Editor.Source, edit: Editor.Edit, frame: Editor.Frame): number {
        const angle = editor.angle(edit)
        const cos = Math.abs(Math.cos(angle))
        const sin = Math.abs(Math.sin(angle))
        return Math.max((cos * frame.w + sin * frame.h) / image.naturalWidth, (sin * frame.w + cos * frame.h) / image.naturalHeight) * edit.zoom
    },
    clamp(image: Editor.Source, edit: Editor.Edit, frame: Editor.Frame): void {
        const angle = editor.angle(edit)
        const cos = Math.cos(angle)
        const sin = Math.sin(angle)
        const scale = editor.scale(image, edit, frame)
        const limitX = Math.max(0, (image.naturalWidth * scale - Math.abs(cos) * frame.w - Math.abs(sin) * frame.h) / 2)
        const limitY = Math.max(0, (image.naturalHeight * scale - Math.abs(sin) * frame.w - Math.abs(cos) * frame.h) / 2)
        const dx = edit.tx * frame.w
        const dy = edit.ty * frame.h
        const x = Math.max(-limitX, Math.min(limitX, cos * dx + sin * dy))
        const y = Math.max(-limitY, Math.min(limitY, -sin * dx + cos * dy))
        edit.tx = (cos * x - sin * y) / frame.w
        edit.ty = (sin * x + cos * y) / frame.h
    },
    output(image: Editor.Source, edit: Editor.Edit, output: Editor.Output, round?: boolean): { width: number, height: number } {
        if ('width' in output) {
            if (!round) return output
            const side = Math.min(output.width, output.height)
            return { width: side, height: side }
        }
        const ratio = editor.ratio(image, edit, output, round)
        const frame = editor.frame(output.max, output.max, ratio)
        const scale = Math.max(1, editor.scale(image, edit, frame))
        return { width: Math.max(1, Math.round(frame.w / scale)), height: Math.max(1, Math.round(frame.h / scale)) }
    },
    grain(): HTMLCanvasElement {
        if (noise) return noise
        noise = document.createElement('canvas')
        noise.width = noise.height = 160
        const context = noise.getContext('2d')!
        const data = context.createImageData(160, 160)
        for (let i = 0; i < data.data.length; i += 4) {
            const value = Math.random() * 255
            data.data[i] = data.data[i + 1] = data.data[i + 2] = value
            data.data[i + 3] = 255
        }
        context.putImageData(data, 0, 0)
        return noise
    },
    layer(ctx: CanvasRenderingContext2D, image: HTMLImageElement, frame: Editor.Frame, edit: Editor.Edit, filter: string, opacity: number): void {
        const scale = editor.scale(image, edit, frame)
        const w = image.naturalWidth * scale
        const h = image.naturalHeight * scale
        ctx.save()
        ctx.translate(frame.x + frame.w * (0.5 + edit.tx), frame.y + frame.h * (0.5 + edit.ty))
        ctx.rotate(editor.angle(edit))
        ctx.scale(edit.flipX ? -1 : 1, edit.flipY ? -1 : 1)
        ctx.filter = filter
        ctx.globalAlpha = opacity
        ctx.drawImage(image, -w / 2, -h / 2, w, h)
        ctx.restore()
    },
    paint(canvas: HTMLCanvasElement, image: HTMLImageElement, frame: Editor.Frame, edit: Editor.Edit): void {
        const ctx = canvas.getContext('2d')!
        const { width, height } = canvas
        const preset = EDITOR_PRESETS.find(item => item.key === edit.preset) ?? EDITOR_PRESETS[0]
        const brightness = (1 + edit.brightness / 100) * 2 ** (edit.exposure / 100)
        const filter = `brightness(${brightness}) contrast(${1 + edit.contrast / 100}) saturate(${1 + edit.saturation / 100}) hue-rotate(${edit.hue}deg) blur(${edit.blur * frame.w * 0.00012}px)`
        const strength = edit.intensity / 100
        ctx.clearRect(0, 0, width, height)
        editor.layer(ctx, image, frame, edit, filter, 1)
        if (preset.filter && strength) editor.layer(ctx, image, frame, edit, `${filter } ${ preset.filter}`, strength)
        const warmth = edit.warmth + ('warmth' in preset ? preset.warmth * strength : 0)
        const vignette = edit.vignette + ('vignette' in preset ? preset.vignette * strength : 0)
        if (!warmth && !vignette && !edit.grain) return
        const mask = document.createElement('canvas')
        mask.width = width
        mask.height = height
        mask.getContext('2d')!.drawImage(canvas, 0, 0)
        ctx.save()
        if (warmth) {
            ctx.globalCompositeOperation = 'soft-light'
            ctx.globalAlpha = Math.min(1, Math.abs(warmth) * 0.007)
            ctx.fillStyle = warmth > 0 ? '#ff9628' : '#2882ff'
            ctx.fillRect(0, 0, width, height)
        }
        if (vignette) {
            const radius = Math.hypot(frame.w, frame.h) / 2
            const x = frame.x + frame.w / 2
            const y = frame.y + frame.h / 2
            const gradient = ctx.createRadialGradient(x, y, radius * 0.35, x, y, radius * 1.05)
            gradient.addColorStop(0, 'transparent')
            gradient.addColorStop(1, 'black')
            ctx.globalCompositeOperation = 'source-over'
            ctx.globalAlpha = Math.min(1, vignette * 0.009)
            ctx.fillStyle = gradient
            ctx.fillRect(0, 0, width, height)
        }
        if (edit.grain) {
            ctx.globalCompositeOperation = 'overlay'
            ctx.globalAlpha = edit.grain * 0.0055
            ctx.fillStyle = ctx.createPattern(editor.grain(), 'repeat')!
            ctx.fillRect(0, 0, width, height)
        }
        ctx.globalAlpha = 1
        ctx.globalCompositeOperation = 'destination-in'
        ctx.drawImage(mask, 0, 0)
        ctx.restore()
    },
    outline(canvas: HTMLCanvasElement, frame: Editor.Frame, round: boolean, guide: boolean, dpr: number): void {
        const ctx = canvas.getContext('2d')!
        const path = new Path2D()
        if (round) path.arc(canvas.width / 2, canvas.height / 2, frame.w / 2, 0, Math.PI * 2)
        else path.rect(frame.x, frame.y, frame.w, frame.h)
        const shade = new Path2D(path)
        shade.rect(0, 0, canvas.width, canvas.height)
        ctx.save()
        ctx.globalCompositeOperation = 'source-atop'
        ctx.fillStyle = 'rgba(17,15,13,.58)'
        ctx.fill(shade, 'evenodd')
        ctx.globalCompositeOperation = 'source-over'
        ctx.strokeStyle = 'rgba(255,255,255,.9)'
        ctx.lineWidth = 1.5 * dpr
        ctx.stroke(path)
        if (guide) {
            ctx.clip(path)
            ctx.globalCompositeOperation = 'difference'
            ctx.strokeStyle = 'white'
            ctx.lineWidth = dpr
            ctx.beginPath()
            for (const part of [1 / 3, 2 / 3]) {
                ctx.moveTo(frame.x + frame.w * part, frame.y)
                ctx.lineTo(frame.x + frame.w * part, frame.y + frame.h)
                ctx.moveTo(frame.x, frame.y + frame.h * part)
                ctx.lineTo(frame.x + frame.w, frame.y + frame.h * part)
            }
            ctx.stroke()
        }
        ctx.restore()
    },
}

/**
 *
 */
export default editor
