import ts from 'typescript'
import { readFileSync, mkdirSync, cpSync, writeFileSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
import { createChecker } from 'vue-component-meta'
import { createReference } from '../src/runtime/storybook/utils/reference.ts'

const read = (p) => readFileSync(p, 'utf8')
const out = 'site/.cache/content'
const repo = 'https://github.com/crumbleerp/iota'
const version = JSON.parse(read('package.json')).version
const slug = (s) =>
    s
        .replace(/([a-z])([A-Z])/g, '$1-$2')
        .toLowerCase()
        .replace(/[^\p{L}\d]+/gu, '-')
        .replace(/^-|-$/g, '')
const start = '/docs/getting-started/installation/'
const catalog = '/docs/components/'
const brand = '/docs/design-system/'
const pages = []
const stories = Object.values(JSON.parse(read('dist/storybook/index.json')).entries)
const checker = createChecker(resolve('.nuxt/tsconfig.app.json'), { schema: false })
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
function add(group, title, url, md, extra = {}) {
    pages.push({ group, title, url, md, ...extra })
}
const readme = read('README.md')
add(
    'Getting started',
    'Installation',
    start,
    `Install Iota in an existing Nuxt project. Use Node.js 24.16 or newer, Nuxt 4.4 or later and Vue 3.5.

${readme.slice(readme.indexOf('## Install'), readme.indexOf('### Independent prefixes'))}
## Next steps

Try the [Button](${catalog}button/) or explore [all components](${catalog}).`,
)
add(
    'Getting started',
    'Configuration',
    '/docs/getting-started/configuration/',
    'Configure Iota and Nuxt UI from the same Nuxt module.\n\n' +
        readme
            .slice(readme.indexOf('### Independent prefixes'), readme.indexOf('## Try Iota'))
            .replace('### Independent', '## Independent')
            .replace('(src/module.d.mts)', '(' + repo + '/blob/main/src/module.d.mts)'),
)
add(
    'Getting started',
    'Development',
    '/docs/getting-started/development/',
    read('CONTRIBUTING.md')
        .replace(/^# .*\n/, '')
        .replace('(src/runtime/components)', `(${catalog})`)
        .replace('(app/app.vue)', `(${repo}/blob/main/app/app.vue)`),
)
add('Components', 'Overview', catalog, 'Find a component, try its examples and inspect its public API.')
const grouped = Object.groupBy(stories, (s) => s.title)
for (const [key, items] of Object.entries(grouped)) {
    const [group, title] = key.split('/')
    const file = items[0].importPath.replace('.stories.ts', '').replace(/^\.\//, '')
    const storyFile = file + '.stories.ts'
    const tree = ts.createSourceFile(storyFile, read(storyFile), ts.ScriptTarget.Latest, true)
    const declarations = new Map()
    for (const node of tree.statements) {
        if (!ts.isVariableStatement(node)) continue
        for (const variable of node.declarationList.declarations) {
            declarations.set(variable.name.getText(), node)
        }
    }
    const vue = resolve(file + '.vue')
    const reference = createReference(vue, checker.getComponentMeta(vue), false).split('\n').slice(1).join('\n')
    const md = read(file + '.md')
        .replace(/^# .*\n/, '')
        .trim()
    add(group, title, catalog + slug(title) + '/', md, {
        items: items.map(({ id, name, exportName }) => {
            const node = declarations.get(exportName)
            if (!node) throw Error('Missing source for ' + id)
            const meta = declarations.get('meta')
            const source = [meta?.getText(), node.getText()].filter(Boolean).join('\n\n')
            return {
                value: id,
                label: name,
                description: ts.getTextOfJSDocComment(ts.getJSDocCommentsAndTags(node)[0]?.comment),
                source,
                line: tree.getLineAndCharacterOfPosition(node.getStart()).line + 1,
            }
        }),
        file,
        reference,
    })
}
const guides = {
    '00-typography.md': 'Typography',
    '04-colors.md': 'Colors',
    '05-geometry.md': 'Geometry',
    '08-motion.md': 'Motion',
    '09-iconography.md': 'Iconography',
}
const designPath = (file) => brand + file.slice(3, -3) + '/'
add(
    'Design system',
    'Overview',
    brand,
    'Iota uses the same tokens across controls, navigation and overlays. Explore the typography, colors and motion behind the components.\n\n' +
        Object.entries(guides)
            .map(([file, title]) => `- [${title}](${designPath(file)})`)
            .join('\n'),
)
for (const [file, title] of Object.entries(guides)) {
    const md = read('docs/identity/' + file)
        .split('## Design history')[0]
        .replace(/^# .*\n/, '')
        .replace(/^The \[Iota wordmark\].*$/m, '')
        .replace(/\]\(([^)]+)\)/g, (match, href) => {
            if (/^(https?:|#)/.test(href)) return match
            const [target, hash] = href.split('#')
            if (target in guides) return '](' + designPath(target) + (hash ? '#' + hash : '') + ')'
            return '](/docs/identity/' + target.replace(/^\.\//, '') + ')'
        })
    add('Design system', title, designPath(file), md)
}

const index = pages.map(({ group, title, url, items, md, reference, file }, i) => {
    const parts = md.trim().split(/\n\s*\n/)
    const intro = /^[#`!|\[]/.test(parts[0]) ? '' : parts.shift()
    const content = parts.join('\n\n') + (reference ? '\n\n## API\n\n' + reference.replace(/^## /gm, '### ') : '')
    const headings = []
    let fenced = false
    for (const line of content.split('\n')) {
        if (line.startsWith('```')) fenced = !fenced
        if (fenced || !/^#{2,3} /.test(line)) continue
        const text = line.replace(/^#+ /, '').replaceAll('`', '')
        const key = slug(text)
        let id = key,
            n = 1
        while (headings.some((h) => h.id === id)) id = key + '-' + ++n
        headings.push({ label: text, id })
    }
    writeFileSync(out + '/' + i + '.json', JSON.stringify({ intro, content, items, file, headings }))
    return {
        group,
        title,
        url,
        keywords: [...headings.map((h) => h.label), ...(items || []).map((s) => s.label)],
        component: !!items,
    }
})
writeFileSync(out + '/index.json', JSON.stringify({ pages: index, version, repo, start, catalog, brand }))
console.log(pages.length, 'guides and indexes,', stories.length, 'examples')
const assets = 'site/.cache/public'
rmSync(assets, { recursive: true, force: true })
for (const from of ['assets/logo.svg', 'assets/logo-light.svg', 'assets/symbol-light.svg', 'dist/storybook']) {
    cpSync(from, assets + '/' + from.replace(/^dist\//, ''), { recursive: true })
}

for (const { md } of pages) {
    for (const [, path] of md.matchAll(/\]\(\/(docs\/identity\/assets\/[^)]+)\)/g)) {
        if (!path.includes('..')) cpSync(path, assets + '/' + path)
    }
}
