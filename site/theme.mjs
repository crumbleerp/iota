import * as themes from '../src/runtime/components/index.ts'
import { readFileSync, existsSync } from 'node:fs'
const exportsByFile = readFileSync('src/runtime/components/index.ts', 'utf8').split('\n')
export function themeFor(file) {
    const path = file + '.theme.ts'
    if (!existsSync(path)) return
    const source = readFileSync(path, 'utf8')
    const line = exportsByFile.find((row) => row.includes('/' + path.split('/').pop() + "'"))
    if (!line) return { path, name: path.split('/').pop(), code: source.trim() }
    const keys = line
        .match(/\{(.*?)\}/)[1]
        .replace('default as ', '')
        .split(',')
        .map((key) => key.trim())
    const ui = Object.fromEntries(keys.map((key) => [key, themes[key]]))
    return {
        path,
        name: 'app.config.ts',
        code: 'export default defineAppConfig(' + JSON.stringify({ ui }, null, 2) + ')',
    }
}
