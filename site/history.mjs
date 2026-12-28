import { execFileSync } from 'node:child_process'
import { dirname } from 'node:path'

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim().split('\n').filter(Boolean)
const tags = git('tag', '--merged', 'HEAD', '--sort=version:refname', '--list', 'v[0-9]*')
const versions = new Map()
for (const tag of tags) {
    for (const hash of git('rev-list', tag)) if (!versions.has(hash)) versions.set(hash, tag)
}
export function history(file) {
    const dir = dirname(file)
    const groups = new Map()
    for (const row of git(
        'log',
        '--no-merges',
        '--format=%H%x09%cs%x09%s',
        '--',
        dir + '/*.vue',
        dir + '/*.ts',
        ':!*.stories.ts',
        ':!*.test.ts',
    )) {
        const [hash, date, subject] = row.split('\t')
        const tag = versions.get(hash) || 'Unreleased'
        if (!groups.has(tag)) groups.set(tag, { tag, date, commits: [] })
        groups.get(tag).commits.push({ hash, subject })
    }
    return [...groups.values()]
}
