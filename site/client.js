const $ = (selector) => document.querySelector(selector)
const root = document.documentElement
const frame = $('iframe')
const select = $('.demo select')
function preview() {
    if (!frame) return
    const id = select.value
    $('.demo a').href = '/storybook/?path=/story/' + id
    frame.src = '/storybook/iframe.html?embed=1&viewMode=story&id=' + id + '&globals=theme:' + root.dataset.theme
}
if (frame) {
    frame.onload = () => {
        const doc = frame.contentDocument
        if (!doc) return
        const demo = doc.querySelector('.story-demo')
        if (!demo) return
        frame.style.height = '245px'
        const resize = () => {
            frame.style.height = Math.min(620, Math.max(245, demo.scrollHeight)) + 'px'
        }
        new ResizeObserver(resize).observe(demo)
        resize()
    }
    select.onchange = preview
    preview()
}
$('#theme').onclick = () => {
    localStorage.theme = root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
    preview()
}
const menu = $('#menu')
if (menu) {
    menu.onclick = () => menu.setAttribute('aria-expanded', root.classList.toggle('open'))
    const active = $('#sidebar .current')
    if (active && active.offsetTop > innerHeight - 130)
        $('#sidebar').scrollTop = Math.max(0, active.offsetTop - 230)
}
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') root.classList.remove('open')
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        $('#find').click()
    }
})
for (const button of document.querySelectorAll('.copy')) {
    button.onclick = async () => {
        const code = button.parentElement.querySelector('code')
        try {
            await navigator.clipboard.writeText(code.innerText)
        } catch {
            const range = document.createRange()
            range.selectNodeContents(code)
            getSelection().removeAllRanges()
            getSelection().addRange(range)
            return
        }
        const svg = button.innerHTML
        button.disabled = true
        button.textContent = 'Copied'
        setTimeout(() => {
            button.innerHTML = svg
            button.disabled = false
        }, 1300)
    }
}
const links = [...document.querySelectorAll('.toc a[href^="#"]')]
const headings = links.map((a) => document.getElementById(a.hash.slice(1)))
function highlight() {
    const index = Math.max(
        0,
        headings.findLastIndex((h) => h?.getBoundingClientRect().top < 125),
    )
    links.forEach((a, i) => a.classList.toggle('active', i === index))
}
addEventListener('scroll', highlight, { passive: true })
highlight()
const dialog = $('dialog'),
    input = $('dialog input'),
    results = $('dialog section')
let pages,
    selected = 0
function choose(i) {
    selected = i
    Array.from(results.children).forEach((a, n) => a.classList.toggle('current', n === selected))
    results.children[selected]?.scrollIntoView({ block: 'nearest' })
}
function filter() {
    const q = input.value.trim().toLowerCase()
    const score = (p) => (p.title.toLowerCase().startsWith(q) ? 0 : p.title.toLowerCase().includes(q) ? 1 : 2)
    const hits = pages
        .filter((p) =>
            q.split(/\s+/).every((word) => [p.title, p.group, p.keywords].join(' ').toLowerCase().includes(word)),
        )
        .sort((a, b) => score(a) - score(b))
    results.replaceChildren(
        ...hits.map((p) => {
            const a = document.createElement('a')
            a.href = p.url
            a.textContent = p.title
            const small = document.createElement('small')
            small.textContent = p.group
            a.append(small)
            return a
        }),
    )
    if (!hits.length) results.textContent = 'No matching pages'
    choose(0)
}
$('#find').onclick = async () => {
    pages ??= await fetch('/search.json').then((r) => r.json())
    input.value = ''
    dialog.showModal()
    filter()
    input.focus()
}
$('dialog button').onclick = () => dialog.close()
dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close()
}
input.oninput = filter
input.onkeydown = (e) => {
    const count = results.children.length
    if (!count) return
    if (e.key === 'Enter') results.children[selected].click()
    if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
        e.preventDefault()
        choose((selected + count + (e.key === 'ArrowDown' ? 1 : -1)) % count)
    }
}
