import { readFileSync, readdirSync, mkdirSync, cpSync, writeFileSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
import { Marked } from 'marked'
import hljs from 'highlight.js/lib/common'
import { icons } from '@iconify-json/vadivam'
import { createChecker } from 'vue-component-meta'
import { createReference } from '../src/runtime/storybook/utils/reference.ts'

const read = (p) => readFileSync(p, 'utf8')
const out = 'dist/pages'
const repo = 'https://github.com/crumbleerp/iota'
const version = JSON.parse(read('package.json')).version
const esc = (s) =>
    s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const slug = (s) =>
    s
        .replace(/([a-z])([A-Z])/g, '$1-$2')
        .toLowerCase()
        .replace(/[^\p{L}\d]+/gu, '-')
        .replace(/^-|-$/g, '')
const icon = (name) => `<svg aria-hidden="true" viewBox="0 0 24 24">${icons.icons[name].body}</svg>`
const link = (url, title, cls = '') => `<a href="${url}" class="${cls}">${title}</a>`
const copy = `<button class="copy" aria-label="Copy code">${icon('copy')}</button>`
const books = '/storybook/'
const start = '/docs/getting-started/installation/'
const catalog = '/docs/components/'
const brand = '/docs/design-system/'
const pages = []
const stories = Object.values(JSON.parse(read('dist/storybook/index.json')).entries)
const checker = createChecker(resolve('.nuxt/tsconfig.app.json'), { schema: false })
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
for (const from of [
    'assets',
    'docs/identity/assets',
    'docs/assets',
    'dist/storybook',
    'site/style.css',
    'site/client.js',
])
    cpSync(from, out + '/' + from.replace(/^(dist|site)\//, ''), { recursive: true })
for (const weight of [400, 500, 600, 700])
    cpSync(`node_modules/@fontsource/onest/files/onest-latin-${weight}-normal.woff2`, `${out}/${weight}.woff2`)
function save(url, html) {
    mkdirSync(out + url, { recursive: true })
    writeFileSync(out + url + 'index.html', html)
}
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
    const vue = resolve(file + '.vue')
    const reference = createReference(vue, checker.getComponentMeta(vue), false).split('\n').slice(1).join('\n')
    const md = read(file + '.md')
        .replace(/^# .*\n/, '')
        .trim()
    add(group, title, catalog + slug(title) + '/', md, { items, file, reference })
}
const identity = readdirSync('docs/identity').filter((n) => n.endsWith('.md'))
const designPath = (n) => brand + (n === 'README.md' ? '' : n.slice(3, -3) + '/')
for (const file of ['README.md', ...identity.filter((n) => n !== 'README.md'), 'brand.md']) {
    const path = file === 'brand.md' ? 'docs/brand.md' : 'docs/identity/' + file
    let md = read(path).replace(/\]\(([^)]+)\)/g, (match, href) => {
        if (/^(https?:|#)/.test(href)) return match
        const u = new URL(href, 'https://iota.xlsft.com/' + path)
        let url = u.pathname
        if (url === '/docs/banner/') url = repo + '/tree/main/docs/banner'
        if (url === '/docs/brand.md') url = brand + 'brand/'
        if (url.startsWith('/docs/identity/') && url.endsWith('.md')) url = designPath(url.split('/').pop())
        return '](' + url + u.hash + ')'
    })
    const title =
        file === 'brand.md'
            ? 'Brand assets'
            : file === 'README.md'
              ? 'Design system'
              : md.split('\n')[0].replace(/^# (Iota )?/, '')
    add(
        'Design system',
        title,
        file === 'brand.md' ? brand + 'brand/' : designPath(file),
        md.replace(/^# .*\n/, ''),
    )
}
const groups = Object.entries(Object.groupBy(pages, (p) => p.group))
const nav = [
    [start, 'Get started', 'book-open'],
    [catalog, 'Components', 'grid-2x2'],
    [brand, 'Design system', 'palette'],
]
const search = []
function render(p) {
    const toc = []
    const parser = new Marked({
        renderer: {
            heading({ tokens, depth }) {
                const text = this.parser.parseInline(tokens)
                const base = slug(text.replace(/<[^>]*>/g, ''))
                let id = base,
                    i = 1
                while (toc.some((t) => t.id === id)) id = base + '-' + ++i
                toc.push({ id, text, depth })
                return `<h${depth} id="${id}"><a href="#${id}">${text}</a></h${depth}>`
            },
            code({ text, lang }) {
                const language = lang === 'vue' ? 'xml' : lang
                const code =
                    language && hljs.getLanguage(language) ? hljs.highlight(text, { language }).value : esc(text)
                return `<pre>${copy}<code>${code}</code></pre>`
            },
        },
    })
    const parse = (s) =>
        parser
            .parse(s)
            .replaceAll('<table>', '<div class="table"><table>')
            .replaceAll('</table>', '</table></div>')
    const parts = p.md.trim().split(/\n\s*\n/)
    const intro = /^[#`!|\[]/.test(parts[0]) ? '' : parse(parts.shift())
    let example = ''
    if (p.items) {
        const options = p.items.map((item) => `<option value="${item.id}">${esc(item.name)}</option>`).join('')
        example = `<section class="demo"><div><label>Example <select>${options}</select></label>${link(books + '?path=/story/' + p.items[0].id, 'Storybook ' + icon('arrow-up-right'))}</div><iframe title="${p.title} preview" data-story="${p.items[0].id}"></iframe></section>`
    }
    const content =
        parse(parts.join('\n\n')) +
        (p.reference ? parse('\n## API\n\n' + p.reference.replace(/^## /gm, '### ')) : '')
    const index =
        p.url === catalog
            ? groups
                  .filter(([, g]) => g[0].items)
                  .map(
                      ([group, g]) =>
                          parse('## ' + group) +
                          '<div class="catalog">' +
                          g.map((c) => link(c.url, c.title + icon('arrow-up-right'))).join('') +
                          '</div>',
                  )
                  .join('')
            : ''
    const sidebar = groups
        .map(
            ([group, g]) =>
                `<section><h4>${group}</h4>${g.map((c) => link(c.url, c.title, c === p ? 'current' : '')).join('')}</section>`,
        )
        .join('')
    const idx = pages.indexOf(p)
    const prev = pages[idx - 1],
        next = pages[idx + 1]
    const plain = (s) => s.replace(/<[^>]*>/g, '').trim()
    search.push({
        url: p.url,
        title: p.title,
        group: p.group,
        keywords: [...toc.map((t) => plain(t.text)), ...(p.items || []).map((s) => s.name)].join(' '),
    })
    return `<div class="layout"><aside id="sidebar">${sidebar}</aside>
 <article><div class="kicker">${p.group}${p.file ? link(repo + '/blob/main/' + p.file + '.vue', icon('code') + ' Source') : ''}</div><h1>${p.title}</h1><div class="intro">${intro}</div>
 ${example}${content}${index}
 <footer>${prev ? link(prev.url, icon('arrow-left') + prev.title) : ''}${next ? link(next.url, next.title + icon('arrow-right')) : ''}</footer></article>
 <aside class="toc"><h4>${icon('list')} On this page</h4>${toc.map((t) => link('#' + t.id, t.text, t.depth > 2 ? 'sub' : '')).join('')}
 <hr>${link(repo + '/issues/new/choose', 'Report an issue ' + icon('arrow-up-right'))}
 ${p.file ? link(repo + '/edit/main/' + p.file + '.md', 'Edit this page ' + icon('arrow-up-right')) : ''}</aside></div>`
}
function shell(url, title, html) {
    const active = url.startsWith(catalog) ? catalog : url.startsWith(brand) ? brand : url === '/' ? '' : start
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} · Iota</title>
 <link rel="canonical" href="https://iota.xlsft.com${url}"><link rel="icon" href="/assets/symbol-light.svg">
 <script>document.documentElement.dataset.theme=localStorage.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')</script>
 <link rel="stylesheet" href="/style.css"><script defer src="/client.js"></script></head><body>
 <header><div class="bar">${url === '/' ? '' : `<button id="menu" aria-label="Toggle navigation">${icon('menu')}</button>`}
 <a class="logo" href="/" aria-label="Iota home"></a>${link(repo + '/releases', 'v' + version, 'version')}
 <nav>${nav.map(([href, name, glyph]) => link(href, icon(glyph) + name, active === href ? 'active' : '')).join('')}</nav>
 <button id="find" aria-label="Search documentation">${icon('search')}<span>Search…</span><kbd>⌘ K</kbd></button>
 <button id="theme" aria-label="Toggle color mode">${icon('sun')}${icon('moon')}</button>${link(repo, 'GitHub' + icon('arrow-up-right'), 'github')}</div></header>
 <main>${html}</main>
 <dialog><div>${icon('search')}<input type="search" placeholder="Search documentation…" aria-label="Search documentation" autofocus><button aria-label="Close">${icon('x')}</button></div><section></section></dialog>
 </body></html>`
}
for (const p of pages) save(p.url, shell(p.url, p.title, render(p)))
writeFileSync(out + '/search.json', JSON.stringify(search))
save(
    '/',
    shell(
        '/',
        'UI components for Nuxt and Vue',
        `<div class="hero"><a href="${repo}/releases">Iota v${version} ${icon('arrow-right')}</a>
<h1>Build with Iota</h1><p>63 components for Nuxt and Vue. Explore live examples, customize your theme and check the API as you build.</p>
<div>${link(start, 'Get started ' + icon('arrow-right'), 'primary')}<pre>${copy}<code>pnpm add @crumbleerp/iota</code></pre></div>
<picture><source media="(prefers-reduced-motion: reduce)" srcset="/docs/assets/header.png"><img src="/docs/assets/header.webp" alt="Iota components in light and dark mode"></picture></div>`,
    ),
)
save(
    '/404/',
    shell(
        '/',
        'Page not found',
        `<div class="hero"><h1>Page not found</h1>${link(start, 'Open documentation', 'primary')}</div>`,
    ),
)
cpSync(out + '/404/index.html', out + '/404.html')
console.log(pages.length, 'guides and indexes,', stories.length, 'examples')
