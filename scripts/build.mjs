import { cp, mkdir, rm } from 'node:fs/promises'
import { build } from 'esbuild'

await mkdir('dist', { recursive: true })
await rm('dist/runtime', { recursive: true, force: true })
await build({
    entryPoints: ['src/module.ts'],
    outfile: 'dist/module.mjs',
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node24',
    packages: 'external',
})
await cp('src/module.d.mts', 'dist/module.d.mts')
await cp('src/runtime', 'dist/runtime', {
    recursive: true,
    filter: path => !path.endsWith('.stories.ts') && !path.endsWith('.md') && !path.endsWith('/storybook'),
})
