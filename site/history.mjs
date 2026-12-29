import { execFileSync } from 'node:child_process'
import { basename, dirname } from 'node:path'

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim().split('\n').filter(Boolean)
const tags = git('tag', '--merged', 'HEAD', '--sort=version:refname', '--list', 'v[0-9]*')
const versions = new Map()
for (const tag of tags) {
    for (const hash of git('rev-list', tag)) if (!versions.has(hash)) versions.set(hash, tag)
}
// Index each runtime commit once, even when it touches both a public component and its shared implementation.
const commits = git(
    'log',
    '--no-merges',
    '--name-only',
    '--format=%x1e%H%x09%cs%x09%s',
    '--',
    'src/runtime/*.vue',
    'src/runtime/*.ts',
    'src/runtime/*.css',
    ':!*.stories.ts',
    ':!*.test.ts',
    ':!src/runtime/storybook/**',
).join('\n').split('\x1e').filter(Boolean).map((entry) => {
    const [header, ...paths] = entry.trim().split('\n')
    const [hash, date, subject] = header.split('\t')
    const scope = subject.match(/^fix\(([^)]+)\)!?:/)?.[1]
    return { hash, date, subject, paths, scope }
})

export function history(file) {
    const dir = dirname(file)
    const component = basename(dir)
    const groups = new Map()
    for (const { hash, date, subject, paths, scope } of commits) {
        const sharedOverlay = scope === 'overlays' && ['popover', 'tooltip', 'dropdown'].includes(component)
            && paths.some((path) => path.startsWith('src/runtime/components/internal/anchored/'))
        if (scope !== component && !sharedOverlay && !paths.some((path) => path.startsWith(dir + '/'))) continue
        const tag = versions.get(hash) || 'Unreleased'
        if (!groups.has(tag)) groups.set(tag, { tag, date, commits: [] })
        groups.get(tag).commits.push({ hash, subject })
    }
    return [...groups.values()]
}
