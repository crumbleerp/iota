import { describeStory } from './descriptions.mjs'
import { themeFor } from './theme.mjs'
import { history } from './history.mjs'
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
add(
    'Components',
    'Components',
    catalog,
    `Explore ${new Set(stories.map((s) => s.title)).size} components for Nuxt and Vue. Open a component to try it and copy the Vue example.`,
)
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
    const meta = checker.getComponentMeta(vue)
    const reference = createReference(vue, meta, false).split('\n').slice(1).join('\n')
    const md = read(file + '.md')
        .replace(/^# .*\n/, '')
        .trim()
    add(group, title, catalog + slug(title) + '/', md, {
        items: items.map(({ id, name, exportName }) => {
            const node = declarations.get(exportName)
            if (!node) throw Error('Missing source for ' + id)
            const samples = md.split(/^## /m).flatMap((section) => {
                const snippet = section.match(/```vue\n([\s\S]*?)```/)
                return snippet ? [{ label: slug(section.split('\n')[0]), code: snippet[1].trim() }] : []
            })
            const sample = samples.find((s) => s.label === slug(name))
            const initializer = node.declarationList.declarations.find((d) => d.name.getText() === exportName)?.initializer
            const inherited = initializer && ts.isObjectLiteralExpression(initializer) && !initializer.properties.length
            const context = inherited ? declarations.get('meta')?.getText(tree) : undefined
            let source = [context, node.getText(tree)].filter(Boolean).join('\n\n')
            if (sample) {
                source = sample.code.includes('<template>')
                    ? sample.code
                    : '<template>\n' + sample.code.replace(/^/gm, '    ') + '\n</template>'
            }
            return {
                value: id,
                exportName,
                label: name,
                description: describeStory(
                    title,
                    exportName,
                    ts.getTextOfJSDocComment(ts.getJSDocCommentsAndTags(node)[0]?.comment),
                    meta.props,
                ),
                source,
                language: sample ? 'vue' : 'ts',
                storyUrl: repo + '/blob/main/' + storyFile,
                line: tree.getLineAndCharacterOfPosition(node.getStart()).line + 1,
            }
        }),
        file,
        reference,
    })
}
const index = pages.map(({ group, title, url, items, md, reference, file }, i) => {
    const parts = md.trim().split(/\n\s*\n/)
    const intro = /^[#`!|\[]/.test(parts[0]) ? '' : parts.shift()
    const content = parts.join('\n\n') + (reference ? '\n\n## API\n\n' + reference.replace(/^## /gm, '### ') : '')
    const headings = []
    let fenced = false
    const lines = content.split('\n')
    for (const [position, line] of lines.entries()) {
        if (line.startsWith('```')) fenced = !fenced
        if (fenced || !/^#{2,3} /.test(line)) continue
        const text = line.replace(/^#+ /, '').replaceAll('`', '')
        const key = slug(text)
        let id = key,
            n = 1
        while (headings.some((h) => h.id === id)) id = key + '-' + ++n
        headings.push({ label: text, id })
        lines[position] = line.replace(/^(#{2,3} )(.+)$/, `$1[$2](#${id})`)
    }
    writeFileSync(
        out + '/' + i + '.json',
        JSON.stringify({
            theme: file ? themeFor(file) : undefined,
            changes: file ? history(file) : [],
            intro,
            content: lines.join('\n'),
            items,
            file,
            headings,
        }),
    )
    return {
        group,
        title,
        url,
        description:
            {
                Avatar: 'Show a profile photo, initials or an icon.',
                Installation: 'Add Iota to a Nuxt application.',
                Configuration: 'Configure component prefixes, icons and fonts.',
                Development: 'Run the kit locally and test your changes.',
                Components: 'Browse the component library.',
            }[title] ||
            (intro || items?.[0]?.description || title)
                .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
                .replace(/[`*]/g, '')
                .split(/(?<=\.)\s/)[0],
        keywords: [...headings.map((h) => h.label), ...(items || []).map((s) => s.label)],
        component: !!items,
    }
})
writeFileSync(out + '/index.json', JSON.stringify({ pages: index, version, repo, start, catalog }))
console.log(pages.length, 'guides and indexes,', stories.length, 'examples')
const assets = 'site/.cache/public'
rmSync(assets, { recursive: true, force: true })
for (const from of ['assets/logo.svg', 'assets/logo-light.svg', 'assets/symbol.svg', 'assets/symbol-light.svg', 'dist/storybook']) {
    cpSync(from, assets + '/' + from.replace(/^dist\//, ''), { recursive: true })
}
