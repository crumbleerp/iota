import { readdirSync } from 'node:fs'
import { icons } from '@iconify-json/vadivam'
import { describe, expect, it } from 'vitest'
import { resolveDefinitions } from '../src/runtime/components/element/icon/Icon.utils'
import type { Layer } from '@xlsft/animator'

const UI_ROOT = 'src/runtime/assets/animations'
const UI_ICONS = resolveDefinitions(UI_ROOT)

describe('icon assets', () => {
    it('keeps only one JSON file per icon', () => {
        const files = readdirSync(UI_ROOT).filter(file => !file.startsWith('.'))
        expect(files.sort()).toEqual(Object.keys(UI_ICONS).map(name => `${name}.json`).sort())
    })

    it('resolves Vadivam paths alongside local geometry', () => {
        const chart = UI_ICONS['chart-line']
        expect(icons.icons['chart-line']?.body).toContain(`d="${chart?.layers[0]?.d}"`)
        expect(chart?.layers[1]?.motion).toBeDefined()
        expect(chart).not.toHaveProperty('source')
        expect(chart?.layers[0]).not.toHaveProperty('path')
    })

    it.each([
        ['clipboard-paste', '', 'pasted'],
        ['git-pull-request-create', 'creating', 'created'],
        ['send', 'sending', 'sent'],
        ['refresh', 'refreshing', 'refreshed'],
        ['rocket', 'launching', 'deployed'],
        ['save', 'saving', 'saved'],
        ['save-all', 'saving', 'saved'],
        ['copy', '', 'copied'],
        ['database-backup', 'backing-up', 'saved'],
        ['trash', 'deleting', 'deleted'],
        ['search', 'searching', 'found'],
        ['file-search', 'searching', 'found'],
        ['folder-search', 'searching', 'found'],
        ['scan-line', 'scanning', 'matched'],
        ['scan-qr-code', 'scanning', 'matched'],
        ['map-pin', 'checking', 'verified'],
        ['scan-face', 'scanning', 'verified'],
        ['fingerprint-pattern', 'scanning', 'verified'],
        ['log-in', 'pending', 'done'],
        ['log-out', 'pending', 'done'],
    ] as const)('keeps %s results visible after work stops', (name, pending, result) => {
        const icon = UI_ICONS[name]
        if (!icon?.states) throw new Error(name)
        expect(icon.default).toBe('idle')
        expect(Object.keys(icon.states).filter(key => icon.states[key]?.loop)).toEqual(pending ? [pending] : [])
        const outcomes = pending === 'searching' ? [result, 'empty', 'failed'] : [result, 'failed']
        for (const key of outcomes) {
            expect(icon.states[key]).toBeDefined()
            expect(icon.layers.some(layer => layer.show?.length === 1 && layer.show.includes(key))).toBe(true)
        }
    })

    it.each([
        ['link', 'linked', 'connecting', 'broken'],
        ['network', 'online', 'connecting', undefined],
        ['plug-unplug', 'connected', 'connecting', 'unplugged'],
        ['server', 'online', 'starting', 'offline'],
        ['webhook', 'on', 'delivering', 'off'],
    ] as const)('keeps %s compatible while work is pending', (name, initial, pending, active) => {
        const icon = UI_ICONS[name]
        if (!icon?.states) throw new Error(name)
        expect(icon.default).toBe(initial)
        expect(icon.active).toBe(active)
        expect(Object.keys(icon.states).filter(key => icon.states[key]?.loop)).toEqual([pending])
        const cycles = icon.layers.flatMap(layer => layer.cycles?.[pending] ?? [])
        expect(cycles.length).toBeGreaterThan(0)
        for (const cycle of cycles) {
            const frames = cycle.frames.map(({ transform, d, opacity }) => ({ transform, d, opacity }))
            expect(frames[0]).toEqual(frames.at(-1))
        }
        if (name !== 'link') {
            expect(icon.states.failed).toBeDefined()
            expect(icon.layers.some(layer => layer.show?.length === 1 && layer.show.includes('failed'))).toBe(true)
        }
    })

    it.each(['lock', 'lock-keyhole'])('keeps %s shut until the unlock succeeds', (name) => {
        const icon = UI_ICONS[name]
        if (!icon?.states) throw new Error(name)
        expect(icon.active).toBe('unlocked')
        expect(icon.states.unlocking?.loop).toBe(true)
        expect(icon.states.failed?.end).toBeFalsy()
        expect(icon.impact?.start?.from).toBe('unlocked')
        const shackle = icon.layers.find(layer => layer.cycles?.unlocking)
        expect(shackle?.cycles?.unlocking?.frames.every(frame => frame.d?.startsWith('path("M16 9V') && frame.d.endsWith('V9")'))).toBe(true)
    })

    it('shares the sync gesture across cloud and Wi-Fi while keeping their outlines fixed', () => {
        const cloud = UI_ICONS['cloud-sync']
        expect(cloud?.states?.syncing?.loop).toBe(true)
        expect(cloud?.layers[0]?.motion).toBeUndefined()
        expect(cloud?.layers.slice(1)).toEqual(UI_ICONS['wifi-sync']?.layers.slice(1))
    })

    it.each(['package-check', 'credit-card', 'ticket'])('keeps the %s result hidden while verification is pending', (name) => {
        const icon = UI_ICONS[name]
        expect(icon?.default).toBe(name === 'package-check' ? 'checking' : 'idle')
        expect(icon?.states?.checking?.loop).toBe(true)
        expect(icon?.layers.filter(layer => layer.show?.includes('checking'))).toHaveLength(1)
        expect(icon?.layers.find(layer => layer.draw)?.show).toEqual(['verified'])
    })

    it.each(['mic', 'video', 'screen-share', 'camera', 'webcam'])('distinguishes disabled and blocked access for %s', (name) => {
        const icon = UI_ICONS[name]
        expect(icon?.default).toBe('on')
        expect(icon?.active).toBe('off')
        expect(icon?.layers.find(layer => layer.draw)?.show).toEqual(['off'])
        expect(icon?.layers.some(layer => layer.show?.includes('blocked'))).toBe(true)
    })

    it.each(['circle-play-pause', 'square-play-pause'])('keeps the frame of %s still while buffering', (name) => {
        const icon = UI_ICONS[name]
        expect(icon?.default).toBe('play')
        expect(icon?.active).toBe('pause')
        expect(icon?.layers[0]).toEqual({ d: expect.any(String) })
        expect(icon?.states?.buffering?.loop).toBe(true)
        expect(icon?.layers.find(layer => layer.cycles?.buffering)?.show).toEqual(['buffering'])
        expect(icon?.layers.some(layer => layer.show?.includes('stop'))).toBe(true)
    })

    it('pulses the Bluetooth signal only while searching', () => {
        const icon = UI_ICONS['bluetooth']
        expect(icon?.active).toBe('connected')
        expect(icon?.states?.searching?.loop).toBe(true)
        expect(icon?.layers.find(layer => layer.cycles?.searching)?.show).toEqual(['searching'])
    })

    it.each(['table-cells-merge-split', 'list-chevrons-up-down'])('preserves the grid of %s', (name) => {
        const layers = UI_ICONS[name]?.layers
        expect(layers?.[0]).toEqual({ d: expect.any(String) })
        expect(layers?.[1]?.endD).toBeDefined()
    })

    it('retracts the rays as the sun becomes a crescent', () => {
        const icon = UI_ICONS['sun-moon']
        expect(icon?.default).toBe('light')
        expect(icon?.active).toBe('dark')
        expect(icon?.states?.dark?.end).toBe(true)
        expect(icon?.layers[0]?.endD).toBeDefined()
        expect(icon?.layers[1]?.reverse).toBe(true)
    })

    it('keeps the same bulb and base when the rays retract', () => {
        const bulb = UI_ICONS['lightbulb']
        expect(bulb?.layers).toHaveLength(2)
        expect(bulb?.layers[0]).toEqual({ d: expect.any(String) })
        expect(bulb?.layers[1]?.show).toEqual(['on'])
        expect(bulb?.layers[1]?.reverse).toBe(true)
    })

    it('draws both results in the search lens', () => {
        expect(UI_ICONS).not.toHaveProperty('search-check')
        expect(UI_ICONS).not.toHaveProperty('search-x')
        const results = UI_ICONS['search']?.layers.filter(layer => layer.draw && layer.motion)
        expect(results?.map(layer => layer.show)).toEqual([['found'], ['failed'], ['failed']])
    })

    it('keeps the map anchor fixed during verification', () => {
        const pin = UI_ICONS['map-pin']
        expect(pin?.layers[0]).toEqual({ d: expect.any(String) })
        expect(pin?.layers.find(layer => layer.draw)?.show).toEqual(['verified'])
    })

    it('keeps the spelling result under application control', () => {
        const icon = UI_ICONS['spell-check']
        expect(icon?.default).toBe('checking')
        expect(icon?.states?.checking?.loop).toBe(true)
        expect(icon?.layers.find(layer => layer.draw)?.show).toEqual(['correct'])
        expect(icon?.layers.some(layer => layer.show?.includes('incorrect'))).toBe(true)
    })

    it('distinguishes power transitions from confirmed shutdown', () => {
        const icon = UI_ICONS['power']
        if (!icon?.states) throw new Error('power')
        expect(icon.active).toBe('off')
        expect(Object.keys(icon.states).filter(key => icon.states[key]?.end)).toEqual(['off'])
        expect(Object.keys(icon.states).filter(key => icon.states[key]?.loop)).toEqual(['starting', 'stopping'])
        const stem = icon.layers.find(layer => layer.d === 'M12 2V12')
        expect(stem?.cycles?.starting?.frames).not.toEqual(stem?.cycles?.stopping?.frames)
    })

    it.each([
        ['timer', 'running', 'off'],
        ['radar', 'scanning', undefined],
    ] as const)('only loops %s during the pending state', (name, pending, active) => {
        const icon = UI_ICONS[name]
        if (!icon?.states) throw new Error(name)
        expect(icon.active).toBe(active)
        expect(Object.keys(icon.states).filter(key => icon.states[key]?.loop)).toEqual([pending])
        const needle = icon.layers.find(layer => layer.cycles?.[pending])
        expect(needle?.cycles?.[pending]?.frames.map(frame => frame.transform)).toEqual(['rotate(0deg)', 'rotate(360deg)'])
    })

    it('settles the gauge at three levels around one fixed pivot', () => {
        const icon = UI_ICONS['gauge']
        if (!icon?.states) throw new Error('gauge')
        expect(icon.default).toBe('mid')
        expect(Object.keys(icon.states)).toEqual(['low', 'mid', 'high'])
        const needle = icon.layers[1]
        expect(needle?.origin).toBe('12px 14.5px')
        expect(needle?.turn?.low).toBe('rotate(-60deg)')
        expect(needle?.start).toBe('rotate(0deg)')
        expect(icon.states.high?.end).toBe(true)
        expect(icon.states.high?.loop).toBe('optional')
        const tremor = needle?.cycles?.high
        expect(tremor?.delay).toBe(icon.transition.duration)
        expect(tremor?.frames[0]?.transform).toBe('rotate(0deg)')
        expect(tremor?.frames.at(-1)?.transform).toBe('rotate(0deg)')
        expect(needle?.end).toBe('rotate(60deg)')
        expect(needle?.motion?.frames[0]?.transform).toBe('rotate(0deg)')
        const samples = icon.transition.easing.slice(7, -1).split(',').map(Number)
        expect(samples[0]).toBe(0)
        expect(samples.at(-1)).toBe(1)
        const peak = samples.findIndex(value => value > 1)
        expect(peak).toBeGreaterThan(0)
        expect(samples.slice(peak).some(value => value < 1)).toBe(true)
    })

    it.each(['zoom-in', 'zoom-out', 'rotate-ccw-clock', 'gauge', 'chart-line', 'chart-bar', 'chart-pie'])('keeps the frame of %s still', (name) => {
        const icon = UI_ICONS[name]
        expect(icon?.motion).toBeUndefined()
        expect(icon?.layers[0]?.motion).toBeUndefined()
        expect(icon?.layers.slice(1).some(layer => layer.motion)).toBe(true)
    })

    it('keeps the clapper on the rim throughout the swing', () => {
        const bell = UI_ICONS['bell']
        if (!bell?.states) throw new Error('bell')
        expect(bell.states.ringing?.loop).toBe(true)
        const [shell, clapper] = bell.layers
        expect(shell?.origin).toBe(clapper?.origin)
        const swing = (layer?: Layer) => layer?.motion?.frames.map(({ offset, transform }) => ({
            offset, rotation: transform.split(' ')[0],
        }))
        expect(swing(shell)).toEqual(swing(clapper))
        expect(clapper?.motion?.frames.some(frame => frame.transform.includes('translateX(-'))).toBe(true)
    })

    it('preserves the confirmation glyph and the draft shortcut', () => {
        const copy = UI_ICONS['copy-check']
        const request = UI_ICONS['git-pull-request']
        expect(copy?.default).toBe('copied')
        expect(request?.default).toBe('draft')
        expect(request?.active).toBe('ready')
        expect(request?.layers.some(layer => layer.show?.includes('merged') && !layer.show.includes('closed'))).toBe(true)
    })

    it.each(['folder-sync', 'wifi-sync', 'calendar-sync'])('keeps %s curled for every turn while syncing', (name) => {
        const icon = UI_ICONS[name]
        if (!icon?.states) throw new Error(name)
        expect(Object.keys(icon.states).filter(key => icon.states[key]?.loop)).toEqual(['syncing'])
        const layer = icon.layers.find(item => item.cycles?.syncing)
        const cycle = layer?.cycles?.syncing
        expect(cycle?.d).toBeTruthy()
        expect(cycle?.d).not.toBe(layer?.d)
        expect(cycle?.easing).toBe('linear')
        expect(cycle?.frames).toEqual([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }])
    })

    it.each(['wifi', 'globe'])('retracts fixed strokes on %s', (name) => {
        const icon = UI_ICONS[name]
        expect(icon?.layers.some(layer => layer.reverse && layer.draw)).toBe(true)
        expect(icon?.layers.every(layer => !layer.endD)).toBe(true)
    })

    it('keeps the copy gesture on the page and both result marks', () => {
        const icon = UI_ICONS['copy']
        if (!icon?.states) throw new Error('copy')
        const sheet = icon.layers[1]
        expect(sheet?.motion).toBeDefined()
        for (const layer of icon.layers.slice(2)) {
            expect(layer.motion).toEqual(sheet?.motion)
            expect(layer.origin).toBe(sheet?.origin)
        }
    })

    it('plays opposite gestures on the visible middle layer', () => {
        const layers = UI_ICONS['layers-front-back']!.layers
        const front = layers.find(layer => layer.show?.includes('front') && layer.actions?.front)
        const back = layers.find(layer => layer.show?.includes('back') && layer.actions?.back)
        expect(front?.actions?.front?.frames[1]?.transform).toBe('scale(0.87)')
        expect(back?.actions?.back?.frames[1]?.transform).toBe('scale(1.09)')
    })

    it('keeps both blades on a common pivot and closes them in opposite directions', () => {
        const [upper, lower] = UI_ICONS['scissors']!.layers
        expect(upper?.origin).toBe('12px 12px')
        expect(lower?.origin).toBe(upper?.origin)
        const angles = (layer?: Layer) => layer?.motion?.frames.map(frame => Number(frame.transform.slice(7, -4)))
        expect(angles(upper)?.some(angle => angle < -20)).toBe(true)
        expect(angles(lower)).toEqual(angles(upper)?.map(angle => -angle || 0))
    })

    it('keeps the image frame still while the loading ring and click pulse run independently', () => {
        const image = UI_ICONS['image']
        expect(image?.default).toBe('visible')
        expect(image?.active).toBe('hidden')
        expect(image?.states?.loading?.loop).toBe(true)
        expect(image?.layers[0]?.show).toEqual(['visible', 'loading', 'failed'])
        const ring = image?.layers.find(layer => layer.cycles?.loading)
        expect(ring?.show).toEqual(['loading'])
        expect(ring?.actions).toBeUndefined()
        expect(image?.layers.some(layer => layer.actions?.loading)).toBe(true)
    })

    for (const [name, icon] of Object.entries(UI_ICONS)) {
        it(`checks the geometry and motion of ${name}`, () => {
            expect(name).toMatch(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/)
            for (const layer of icon.layers) {
                expect(layer.d).toMatch(/^[Mm]/)
                for (const track of [layer.motion, ...Object.values(layer.actions ?? {}), ...Object.values(layer.cycles ?? {})]) {
                    if (track?.frames.some(frame => /rotate|scale/.test(frame.transform))) {
                        expect(layer.origin).toBeTruthy()
                    }
                }
            }
            expect(icon.layers.length).toBeGreaterThan(0)
            expect(icon).not.toHaveProperty('kind')
            if (icon.states) {
                const names = Object.keys(icon.states)
                expect(names.length).toBeGreaterThanOrEqual(2)
                expect(names).toContain(icon.default)
                if (icon.active) expect(names).toContain(icon.active)
                for (const key of names) {
                    expect(key).toMatch(/^[a-z][a-z0-9-]*$/)
                    const pose = icon.states[key]
                    const playable = [icon, ...icon.layers].some(part => {
                        if ('show' in part && part.show && !part.show.includes(key)) return false
                        if (part.actions?.[key]) return true
                        if (pose?.loop || !part.motion) return false
                        return !(pose?.end && 'endD' in part && part.endD && part.motion.frames.some(frame => frame.d))
                    })
                    expect(playable, `${name}/${key} needs a visible play gesture`).toBe(true)
                    if (icon.states[key]?.loop) expect(icon.layers.some(layer => layer.cycles?.[key] ?? layer.motion)).toBe(true)
                }
                expect(icon.layers.some(layer => layer.draw !== undefined || layer.endD !== undefined || layer.start !== layer.end || Object.keys(layer.cycles ?? {}).length > 0)).toBe(true)
                for (const layer of icon.layers) {
                    for (const key of [...layer.show ?? [], ...Object.keys(layer.turn ?? {})]) expect(names).toContain(key)
                    for (const [key, cycle] of Object.entries(layer.cycles ?? {})) {
                        expect([true, 'optional']).toContain(icon.states[key]?.loop)
                        if (icon.states[key]?.loop === 'optional') {
                            expect(!!icon.motion || icon.layers.some(part => part.motion)).toBe(true)
                        }
                        expect(cycle.duration).toBeGreaterThan(0)
                        expect(cycle.delay).toBeGreaterThanOrEqual(0)
                        expect(cycle.frames.length).toBeGreaterThanOrEqual(2)
                        if (cycle.d) expect(cycle.d.match(/[a-z]/gi)).toEqual(layer.d.match(/[a-z]/gi))
                    }
                    if (layer.draw !== undefined) {
                        expect(layer.draw).toBeGreaterThan(0)
                    }
                    if (!layer.endD) continue
                    const commands = (d: string) => d.replace(/-?(?:\d*\.)?\d+/g, '#')
                    expect(commands(layer.endD)).toBe(commands(layer.d))
                }
                expect(icon.transition.duration).toBeGreaterThan(0)
                for (const track of Object.values(icon.impact ?? {})) {
                    if (track.from) expect(names).toContain(track.from)
                }
                expect(Object.keys(icon.impact ?? {}).every(key => ['start', 'end'].includes(key))).toBe(true)
            }

            const layers = [icon, ...icon.layers]
            const tracks = layers.flatMap(part => [...(part.motion ? [part.motion] : []), ...Object.values(part.actions ?? {})])

            if (!icon.states || tracks.length) {
                expect(tracks.length).toBeGreaterThan(0)
                for (const track of tracks) {
                    const start = track.frames[0]?.transform
                    const end = track.frames.at(-1)?.transform
                    if (name === 'hourglass') {
                        expect(start).toBe('rotate(0deg) scale(1)')
                        expect(end).toBe('rotate(180deg) scale(1)')
                    } else expect(end?.replace(/^rotate\(-?360deg\)/, 'rotate(0deg)')).toBe(start)
                }
            }

            if (icon.states) tracks.push(...Object.values(icon.impact ?? {}))
            for (const track of tracks) {
                expect(track.duration).toBeGreaterThan(0)
                expect(track.delay).toBeGreaterThanOrEqual(0)
                expect(track.frames.length).toBeGreaterThanOrEqual(2)
                let previous = -1
                for (const frame of track.frames) {
                    expect(frame.transform).toBeTypeOf('string')
                    if (frame.opacity !== undefined) {
                        expect(frame.opacity).toBeGreaterThanOrEqual(0)
                        expect(frame.opacity).toBeLessThanOrEqual(1)
                    }
                    if (frame.d) {
                        expect(frame.d).toMatch(/^path\(".+"\)$/)
                        expect(frame.d.replace(/-?[\d.]+/g, '#')).toBe(track.frames[0]?.d?.replace(/-?[\d.]+/g, '#'))
                    }
                    const scale = /scale\(([\d.]+)\)$/.exec(String(frame.transform))
                    if (scale) expect(Number(frame.strokeWidth) * Number(scale[1])).toBeCloseTo(2, 4)
                    if (typeof frame.offset === 'number') {
                        expect(frame.offset).toBeGreaterThan(previous)
                        expect(frame.offset).toBeLessThanOrEqual(1)
                        expect(frame.offset).toBeGreaterThanOrEqual(0)
                        previous = frame.offset
                    }
                }
            }
        })
    }
})
