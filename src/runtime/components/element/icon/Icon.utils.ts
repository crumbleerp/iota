import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { icons } from '@iconify-json/vadivam'
import { resolveIcon, type Definition, type Input } from '@xlsft/animator'

/** Resolve path references once for previews, SSR and the client. */
export function resolveDefinitions(root: string): Record<string, Definition> {
    const result: Record<string, Definition> = {}
    for (const file of readdirSync(root).sort()) {
        if (!file.endsWith('.json')) continue
        const name = file.slice(0, -5)
        if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(name)) throw new Error(`Invalid icon name: ${file}`)
        try {
            const input: Input = JSON.parse(readFileSync(join(root, file), 'utf8'))
            result[name] = resolveIcon(input, { vadivam: icons })
        } catch (cause) {
            throw new Error(`Invalid icon: ${file}`, { cause })
        }
    }
    return result
}
