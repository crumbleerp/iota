import { readFileSync } from 'node:fs'
import { basename, relative } from 'node:path'
import type { Type, TypeReference } from 'typescript'
import type { ComponentMeta, Declaration } from 'vue-component-meta'

/** Resolve named types inside optional values, arrays and event tuples.
 * @param type TypeScript type provided by Vue.
 * @param depth Bound recursion into generic arguments.
 * @returns The first source declaration outside generated files.
 */
function resolveType(type?: Type, depth = 0): Declaration | undefined {
    if (!type || depth > 4) return
    const symbol = type.aliasSymbol ?? type.getSymbol()
    const declaration = symbol?.declarations?.[0]
    if (declaration && !symbol?.name.startsWith('__')) {
        const file = declaration.getSourceFile().fileName
        if (!file.includes('/node_modules/') && !file.includes('/.nuxt/') && !file.endsWith('.vue')) {
            return { file, range: [declaration.getStart(), declaration.end] }
        }
    }
    const children = type.isUnionOrIntersection() ? type.types : type.aliasTypeArguments ?? (type as TypeReference).typeArguments
    for (const child of children?.slice(0, 12) ?? []) {
        const result = resolveType(child, depth + 1)
        if (result) return result
    }
}

/** Generate Markdown from the SFC contract at build time.
 * @param file Component source next to the story.
 * @param meta TypeScript metadata for the component.
 * @param local Only the dev server can launch an editor.
 * @returns Reference tables rendered with UIMarkdown.
 */
export function createReference(file: string, meta: ComponentMeta, local: boolean): string {
    const source = readFileSync(file, 'utf8')
    const outlets = new Map<string, number>()
    const files = new Map([[file, source]])
    const lines = [`# ${ basename(file, '.vue') } / Reference`]
    const methods = {
        link(value: string, location?: Declaration) {
            const text = value.replace(/ \| undefined$/, '').replace(/\s+/g, ' ').replaceAll('|', '\\|').replaceAll('`', '\'')
            const code = text ? `\`${ text }\`` : '—'
            if (!local || !location || !text) return code
            const path = location.file
            const content = files.get(path) ?? readFileSync(path, 'utf8')
            files.set(path, content)
            const prefix = content.slice(0, location.range[0])
            const line = prefix.split('\n').length
            const column = prefix.length - prefix.lastIndexOf('\n')
            return `[${ code }](/__open-in-editor?file=${ encodeURIComponent(`${path }:${ line }:${ column}`)
            } "${ relative(process.cwd(), path) }:${ line }")`
        },
        resolveName(name: string, section: string, declarations: Declaration[]) {
            const key = name.replace(/^update:/, '')
            const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
            const model = key === 'modelValue' ? /defineModel\b[^\n]*?\(\s*(?:\)|\{)/ : new RegExp(`defineModel\\b[^\\n]*?\\(['"]${ escaped }['"]`)
            const macro = section === 'Events' ? 'defineEmits' : 'defineProps'
            let index = section === 'Slots' ? outlets.get(name) ?? -1 : -1
            if (section === 'Props' || name.startsWith('update:')) index = source.search(model)
            if (index >= 0) return { file, range: [index, index] } satisfies Declaration
            const direct = declarations.find(entry => entry.file === file && source.slice(...entry.range).includes(key))
            if (direct) return direct
            const match = section === 'Events'
                ? new RegExp(`defineEmits[^{]*\\{[^}]*?\\b${ escaped }\\b|emit\\(['"]${ escaped }['"]`)
                : new RegExp(`\\bprops\\.${ escaped }\\b`)
            const usage = source.match(match)
            if (usage?.index !== undefined) {
                index = usage.index + usage[0].lastIndexOf(key)
                return { file, range: [index, index] } satisfies Declaration
            }
            return declarations.find(entry => !entry.file.includes('/node_modules/')) ?? { file, range: [Math.max(0, source.indexOf(macro)), 0] } satisfies Declaration
        },
        add(section: string, entry: { name: string, type: string, getDeclarations?: () => Declaration[], getTypeObject?: () => Type | undefined }, fallback?: string) {
            const name = methods.resolveName(entry.name, section, entry.getDeclarations?.() ?? [])
            const type = local ? resolveType(entry.getTypeObject?.()) ?? name : undefined
            const cells = [methods.link(entry.name, name), methods.link(entry.type, type)]
            if (fallback !== undefined) cells.push(fallback)
            lines.push(`| ${ cells.join(' | ') } |`)
        },
    }
    const props = meta.props.filter(prop => !prop.global)
    if (props.length) {
        lines.push('## Props', '| Name | Type | Default |', '| --- | --- | --- |')
        for (const prop of props) methods.add('Props', prop, prop.required ? '**Required**' : methods.link(prop.default ?? ''))
    }
    const slots = new Map<string, { name: string, type: string }>(meta.slots.map(slot => [slot.name, slot]))
    for (const match of source.matchAll(/<slot\b([^>]*)>/g)) {
        const attrs = match[1] ?? ''
        const expression = attrs.match(/:name="([^"]+)"/)?.[1]
        const fallback = expression?.match(/(?:\?\?|\|\||:)\s*'([^']+)'/)?.[1]
        if (expression && !fallback) continue
        const suffix = expression?.match(/\+\s*'([^']+)'/)?.[1] ?? ''
        const name = fallback ? fallback + suffix : attrs.match(/\bname="([^"]+)"/)?.[1] ?? 'default'
        if (!outlets.has(name)) outlets.set(name, match.index)
        if (!slots.has(name)) slots.set(name, { name, type: '' })
    }
    for (const section of [
        { title: 'Events', entries: meta.events },
        { title: 'Slots', entries: Array.from(slots.values()) },
        { title: 'Exposed', entries: meta.exposed },
    ]) {
        if (!section.entries.length) continue
        lines.push('', `## ${ section.title}`, '| Name | Type |', '| --- | --- |')
        for (const entry of section.entries) methods.add(section.title, entry)
    }
    return lines.join('\n')
}
