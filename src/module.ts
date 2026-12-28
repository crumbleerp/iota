import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { icons } from '@iconify-json/vadivam'
import { addComponentsDir, addImports, addTemplate, addTypeTemplate, createResolver, defineNuxtModule, updateTemplates } from '@nuxt/kit'
import metadata from '@xlsft/animator/package.json' with { type: 'json' }
import { defu } from 'defu'
import defaults from './defaults.ts'
import { resolveDefinitions } from './runtime/components/element/icon/Icon.utils.ts'
import * as themes from './runtime/components/index.ts'
import theme from './runtime/ui.theme.ts'
import type { IotaOptions } from './module.mjs'
import type { ModuleDependencies } from 'nuxt/schema'

/** Generate local links without shipping the catalog or renderer to the browser. */
async function createCatalog(source: string, output: string, cache: string, prepare: boolean): Promise<string> {
    await mkdir(cache, { recursive: true })
    const root = join(source, 'assets/animations')
    const states: string[] = []
    const binary: string[] = []
    const playable: string[] = []
    const entries = new Map<string, { kind: string, path?: string }>()
    const dir = join(output, 'vadivam')
    await mkdir(dir, { recursive: true })
    const pack = { ...icons.icons }
    for (const [name, alias] of Object.entries(icons.aliases ?? {})) {
        const glyph = icons.icons[alias.parent]
        if (glyph) pack[name] = glyph
    }
    const version = createHash('sha256').update(JSON.stringify(pack)).digest('hex')
    const manifest = join(dir, '.version')
    const fresh = existsSync(manifest) && await readFile(manifest, 'utf8') === version
    for (const [name, glyph] of Object.entries(pack)) {
        const path = join(dir, `${name}.svg`)
        if (!fresh || !existsSync(path)) {
            const width = glyph.width ?? icons.width
            const height = glyph.height ?? icons.height
            await writeFile(path, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">${glyph.body}</svg>`)
        }
        entries.set(name, { kind: 'static', path })
    }
    if (!fresh) await writeFile(manifest, version)

    for (const [name, icon] of Object.entries(resolveDefinitions(root))) {
        const json = `${JSON.stringify(icon, null, 4)}\n`
        if ([icon, ...icon.layers].some(part => part.motion ?? Object.keys(part.actions ?? {}).length)) playable.push(`'${name}'`)
        if (icon.states) {
            const keys = Object.keys(icon.states)
            if (!keys.includes(icon.default) || (icon.active && !keys.includes(icon.active))) {
                throw new Error(`Invalid default or active state for ${name}`)
            }
            states.push(`        '${name}': ${keys.map(key => JSON.stringify(key)).join(' | ')}`)
            if (icon.active) binary.push(`'${name}'`)
        }
        const hash = createHash('sha256').update(metadata.version).update(json).digest('hex')
        const saved = join(cache, `${name}.gif`)
        const stamp = join(cache, `${name}.hash`)
        const changed = !existsSync(saved) || !existsSync(stamp) || await readFile(stamp, 'utf8') !== hash
        // Type generation must not wait for a cold render or link to a missing GIF.
        if (changed && !prepare) {
            const { render } = await import('@xlsft/animator/preview')
            await render(name, icon, saved)
            await writeFile(stamp, hash)
        }
        entries.set(name, changed && prepare ? { kind: 'motion' } : { kind: 'motion', path: saved })
    }

    const lines = [
        'declare namespace UI.Icon {',
        '    /** Local preview links indexed by icon name. */',
        '    interface Catalog {',
    ]
    const previews = ['    /** Per-name documentation for the Vue template language service. */', '    interface Links {']
    for (const [name, { kind, path }] of entries) {
        const link = path
            ? `/** ${kind} / [Open ${name} ${kind === 'static' ? 'SVG' : 'GIF'}](${pathToFileURL(path).href}) */`
            : '/** motion / Enable iota.previews to render the GIF during development. */'
        previews.push(`        '${name}': {
            ${link}
            name: unknown
        }`)
        lines.push(`        ${link}`)
        lines.push(`        '${name}': '${kind}'`)
    }
    lines.push('    }', ...previews, '    }')
    lines.push(
        '    /** Literal states read from each motion definition. */',
        '    interface States {', ...states, '    }',
        '    type State<N> = States[Extract<Local<N>, keyof States>]',
        `    type Binary = ${binary.join(' | ') || 'never'}`,
        `    type Playable = ${playable.join(' | ') || 'never'}`,
        '    type Motion = Playable | keyof States',
        '    /** Vadivam names without motion. */',
        '    type Static = Exclude<keyof Catalog, Motion>',
        '    /** Short names and explicitly scoped icons. */',
        '    type Name = keyof Catalog | `${string}:${string}`',
        '    /** Normalize the default collection before checking motion props. */',
        '    type Local<N> = N extends `vadivam:${infer K}` ? K : N',
        '    /** Accessible action for a standalone icon or field accessory. */',
        `    interface Action { tooltip?: import(${JSON.stringify(join(source, 'components/overlay/tooltip/Tooltip.types'))}).Hint['tooltip']; label?: string; disabled?: boolean; onClick?: (event: MouseEvent) => void }`,
        '    /** Ordered icon attributes for each control slot. */',
        '    type Groups = Record<"leading" | "trailing", (Action & { name: Name; state?: State<Name>; size?: string | number; speed?: number })[]>',
        '    /** An icon in a control. Named states belong to their own icon. */',
        '    type Item<N extends Name> = N | (Action & { slot?: "leading" | "trailing"; size?: string | number; speed?: number } & (',
        '        | { name: N; state?: never }',
        '        | { [K in keyof States]: { name: K | `vadivam:${K}`; state?: States[K] } }[keyof States]',
        '    ))',
        '    /** Select the matching hover link without changing runtime props. */',
        '    type Preview<N> = Local<N> extends keyof Links ? Links[Local<N>] : unknown',
        '}',
    )
    return lines.join('\n')
}

/** Register UI components and generate the editor catalog. */
export default defineNuxtModule<IotaOptions>({
    meta: { name: '@crumbleerp/iota', configKey: 'iota' },
    defaults: { prefix: 'UI' },
    moduleDependencies(nuxt): ModuleDependencies {
        const config = nuxt.options as { iota?: IotaOptions, ui?: IotaOptions['ui'] }
        const shared = { ...config.iota }
        delete shared.prefix
        delete shared.previews
        delete shared.kit
        delete shared.ui
        const settings = defu(config.iota?.ui, shared, config.ui, {
            prefix: 'Nuxt', fonts: false, theme: { defaultVariants: { color: theme.defaultVariants.color } },
        })
        if ((config.iota?.prefix ?? 'UI') === settings.prefix) throw new Error('Iota and Nuxt UI require different component prefixes.')
        config.ui = settings
        return { '@nuxt/ui': {} }
    },
    setup(options, nuxt) {
        const { resolve } = createResolver(import.meta.url)
        nuxt.options.vite.define ??= {}
        nuxt.options.vite.define.__IOTA_VARIANTS__ = JSON.stringify(options.theme?.defaultVariants ?? {})
        nuxt.options.vite.optimizeDeps.include.push('highlight.js/lib/core')
        Object.assign(nuxt.options.appConfig, { ui: defu(nuxt.options.appConfig.ui, themes, defaults) })
        const transform = nuxt.options.imports.transform ??= {}
        transform.include = [...transform.include ?? [], /@crumbleerp\/iota\/dist\/runtime\//]
        nuxt.options.css.unshift(resolve('./runtime/assets/css/main.css'))

        addImports({ name: 'useNotifications', from: resolve('./runtime/composables/useNotifications') })
        addImports({ name: 'useDrag', from: resolve('./runtime/composables/useDrag') })
        const components = options.kit?.components
        addComponentsDir({
            ...components,
            path: resolve('./runtime/components'),
            ignore: ['internal/**', ...components?.ignore ?? []],
            prefix: options.prefix,
            extensions: ['vue'],
            pathPrefix: false,
        })
        nuxt.hook('components:extend', components => {
            const link = components.findIndex(component => component.pascalName === 'NuxtLink' && component.filePath.endsWith('/@nuxt/ui/dist/runtime/components/Link.vue'))
            if (link >= 0) components.splice(link, 1)
            const icon = components.find(component => component.filePath === resolve('./runtime/components/element/icon/Icon.vue'))
            if (!icon) return
            const local = resolve('../docs/identity')
            const docs = existsSync(local) ? pathToFileURL(local).href : 'https://github.com/crumbleerp/iota/blob/main/docs/identity'
            icon.meta = {
                ...icon.meta,
                description: [
                    'Hover over `name` for the selected SVG or GIF.',
                    `[Static grid (SVG)](${docs}/assets/icons/vadivam-grid.svg) / [Motion grid (GIF)](${docs}/assets/icons/motion.gif) / [Iconography](${docs}/09-iconography.md)`,
                ].join(' '),
            }
        })
        const motion = addTemplate({
            filename: 'ui/motion.ts',
            write: true,
            getContents: () => {
                const data = resolveDefinitions(resolve('./runtime/assets/animations'))
                const types = JSON.stringify(resolve('./runtime/motion'))
                return `const icons: Record<string, import(${types}).Definition> = ${JSON.stringify(data)}\nexport default icons\n`
            },
        })
        const template = addTypeTemplate({
            filename: 'ui/icons.d.ts',
            write: true,
            getContents: () => createCatalog(resolve('./runtime'), join(nuxt.options.buildDir, 'ui/previews'), join(nuxt.options.rootDir, '.cache/ui'), !options.previews || !!nuxt.options._prepare || nuxt.options.buildId === 'storybook'),
        })
        if (nuxt.options.dev) {
            nuxt.hook('builder:watch', async (_, path) => {
                if (/runtime\/assets\/animations\/[^/]+\.json$/.test(path)) {
                    await updateTemplates({ filter: t => t.dst === template.dst || t.dst === motion.dst })
                }
            })
        }
    },
})
