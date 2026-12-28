import type { EDITOR_PRESETS, EDITOR_TOOLS } from './ImageEditor.const'

/** Image editor input, viewport and edit history. */
export declare namespace Editor {
    /** Enabled operations. */
    export type Tool = typeof EDITOR_TOOLS[number]

    /** A fixed target or a limit on the longest edge. */
    export type Output = { width: number, height: number } | { max: number }

    /** Source dimensions in decoded pixels. */
    export interface Source {
        naturalWidth: number
        naturalHeight: number
    }

    /** Crop rectangle in logical canvas coordinates. */
    export interface Frame {
        x: number
        y: number
        w: number
        h: number
    }

    /** One undoable edit, independent of viewport resolution. */
    export interface Edit {
        ratio?: number
        zoom: number
        tx: number
        ty: number
        turns: number
        straighten: number
        flipX?: boolean
        flipY?: boolean
        preset: typeof EDITOR_PRESETS[number]['key']
        intensity: number
        exposure: number
        brightness: number
        contrast: number
        saturation: number
        warmth: number
        hue: number
        vignette: number
        blur: number
        grain: number
    }
}
