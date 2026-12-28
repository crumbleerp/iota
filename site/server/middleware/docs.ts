import { defineEventHandler, getRequestURL } from 'nuxt/server'
import { readFile, readdir } from 'node:fs/promises'
import { resolve, extname } from 'node:path'
const root = resolve(process.cwd(), 'site/.cache/public')
const types: Record<string, string> = {
    '.svg': 'image/svg+xml',
    '.js': 'text/javascript',
    '.mjs': 'text/javascript',
    '.webp': 'image/webp',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.css': 'text/css',
    '.woff2': 'font/woff2',
    '.mp4': 'video/mp4',
    '.jpg': 'image/jpeg',
    '.html': 'text/html',
    '.json': 'application/json',
}
let files: Set<string>
export default defineEventHandler(async (event) => {
    if (!import.meta.dev) return
    const file = getRequestURL(event)
        .pathname.slice(1)
        .replace(/^__skip_vite[/]/, '')
    const type = types[extname(file)]
    if (!type) return
    files ??= new Set(await readdir(root, { recursive: true }))
    if (!files.has(file)) return
    return new Response(await readFile(resolve(root, file)), { headers: { 'Content-Type': type } })
})
