<script setup>
import { useScroll, useResizeObserver } from '@vueuse/core'
import { guideAt } from '../guides'
import { pages, repo, catalog } from '../../.cache/content/index.json'
const route = useRoute()
const index = pages.findIndex((p) => p.url === route.path.replace(/\/?$/, '/'))
if (index < 0) throw createError({ statusCode: 404, statusMessage: 'Page not found' })
const page = pages[index]
const { data: guide } = await useAsyncData('guide-' + index, () => guideAt(index), { deep: false })
const article = ref()
const groups = Object.entries(
    Object.groupBy(
        pages.filter((p) => p.component),
        (p) => p.group,
    ),
)
const images = import.meta.glob('../previews/*/*.webp', { query: '?no-inline', import: 'default', eager: true })
const toc = [
    ...(page.url === catalog ? groups.map(([label]) => ({ label, to: '#' + label.toLowerCase() })) : []),
    ...(guide.value.items || []).map((item) => ({ label: item.label, to: '#' + item.value })),
    ...guide.value.headings.map((h) => ({ label: h.label, to: '#' + h.id })),
    ...(guide.value.theme ? [{ label: 'Theme', to: '#component-theme' }] : []),
    ...(guide.value.changes?.length ? [{ label: 'Changelog', to: '#changelog' }] : []),
]
const title = page.title + ' · Iota'
useSeoMeta({ title, description: page.description, ogTitle: title, ogDescription: page.description })
useHead({ link: [{ rel: 'canonical', href: 'https://iota.xlsft.com' + page.url }] })
const outline = ref()
const active = ref(toc[0]?.to)
const viewport = computed(() => article.value?.closest('[data-slot="workspace"]'))
let sections = []
function updateSection() {
    const root = viewport.value
    if (!root || !sections.length) return
    const top = root.getBoundingClientRect().top + 40
    const atEnd = root.scrollTop > 0 && root.scrollTop + root.clientHeight >= root.scrollHeight - 1
    const section = atEnd ? sections.at(-1) : sections.findLast(el => el.getBoundingClientRect().top <= top)
    active.value = '#' + (section ?? sections[0]).id
}
const { isScrolling } = useScroll(viewport, { onScroll: updateSection })
useResizeObserver(article, updateSection)
watch(active, (hash) => {
    const list = outline.value?.querySelector('.toc-list')
    const link = list?.querySelector(`a[href$="${hash}"]`)
    if (!link || !list.clientHeight) return
    const row = link.getBoundingClientRect()
    const bounds = list.getBoundingClientRect()
    if (row.top < bounds.top || row.bottom > bounds.bottom) {
        list.scrollTop += row.top - bounds.top - (list.clientHeight - row.height) / 2
    }
}, { flush: 'post' })
onMounted(() => {
    article.value.querySelectorAll('.guide h2,.guide h3').forEach((el, i) => {
        if (guide.value.headings[i]) el.id = guide.value.headings[i].id
    })
    sections = toc.map(item => article.value.querySelector(item.to)).filter(Boolean)
    const target = sections.find(el => '#' + el.id === route.hash)
    if (target) target.scrollIntoView({ behavior: 'instant' })
    else viewport.value?.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    updateSection()
})
</script>
<template>
    <UIContainer>
        <div class="layout">
            <article ref="article" class="document">
                <div class="row" v-if="page.url !== catalog">
                    <UIBadge color="neutral" :label="page.group" variant="soft" />
                    <UIButton
                        v-if="guide.file"
                        :to="repo + '/blob/main/' + guide.file + '.vue'"
                        target="_blank"
                        label="Source"
                        variant="ghost"
                        size="sm"
                    />
                </div>
                <h1>{{ page.title }}</h1>
                <UIMarkdown preview v-if="guide.intro" :value="guide.intro" />
                <StoryExample v-for="story in guide.items" :key="story.value" :file="guide.file" :story="story" :scrolling="isScrolling" />
                <template v-if="page.url === catalog">
                    <section v-for="[name, entries] in groups" :key="name" class="chapter" :id="name.toLowerCase()">
                        <h2 class="section-title"><a :href="'#' + name.toLowerCase()">{{ name }}</a></h2>
                        <div class="catalog">
                            <NuxtLink v-for="entry in entries" :key="entry.url" :to="entry.url" no-prefetch>
                                <img
                                    v-for="mode in ['light', 'dark']"
                                    :key="mode"
                                    :class="'preview-' + mode"
                                    loading="lazy"
                                    alt=""
                                    :src="images['../previews/' + mode + '/' + entry.title + '.webp']"
                                />
                                <div>
                                    <strong>{{ entry.title }}</strong>
                                    <p>{{ entry.description }}</p>
                                </div>
                            </NuxtLink>
                        </div>
                    </section>
                </template>
                <div v-if="guide.content" class="guide"><UIMarkdown preview :value="guide.content" /></div>
                <ComponentTheme v-if="guide.theme" :theme="guide.theme" class="chapter" />
                <ComponentHistory v-if="guide.changes?.length" :changes="guide.changes" class="chapter" />
                <nav class="pager" aria-label="Adjacent pages">
                    <template v-for="offset in [-1, 1]" :key="offset">
                        <NuxtLink
                            v-if="pages[index + offset]"
                            :rel="offset < 0 ? 'prev' : 'next'"
                            :to="pages[index + offset].url"
                        >
                            <span
                                ><UIIcon
                                    :name="pages[index + offset].component ? 'square-stack' : 'terminal'"
                                    :size="18"
                            /></span>
                            <strong>{{ pages[index + offset].title }}</strong>
                            <p>{{ pages[index + offset].description }}</p>
                        </NuxtLink>
                    </template>
                </nav>
            </article>
            <aside ref="outline">
                <UITitle v-if="toc.length" title="On this page" size="sm" />
                <UIMenu
                    color="neutral"
                    v-if="toc.length"
                    orientation="vertical"
                    :items="toc"
                    :selected="active"
                    value-key="to"
                    variant="solid"
                    :theme="{ viewport: 'toc-list' }"
                    aria-label="On this page"
                />
                <UISeparator v-if="toc.length" />
                <div class="page-actions">
                    <UIButton
                        variant="ghost"
                        size="sm"
                        icon="bug"
                        label="Report an issue"
                        :to="repo + '/issues/new/choose'"
                        target="_blank"
                    />
                    <UIButton
                        v-if="guide.file"
                        variant="ghost"
                        size="sm"
                        icon="pencil"
                        label="Edit this page"
                        :to="repo + '/edit/main/' + guide.file + '.md'"
                        target="_blank"
                    />
                </div>
            </aside>
        </div>
    </UIContainer>
</template>
<style scoped>
.document :deep(:is(.section-title, .guide h2, .guide h3) > a) {
    color: inherit;
    text-decoration: none;
}
.document :deep(:is(.section-title, .guide h2, .guide h3) > a:is(:hover, :focus-visible)) {
    text-decoration: underline;
    text-underline-offset: 0.18em;
}
.chapter,
.document :deep(.guide > article > :is(h2, h3)) {
    scroll-margin-top: 24px;
}
.document :deep(.section-title) {
    font-size: 1.5rem;
    line-height: 1.25;
    letter-spacing: -0.025em;
    font-weight: 600;
}
.document > :is(.guide, .example, .chapter, .pager) {
    margin-top: 24px;
}
.layout {
    max-width: 1110px;
    margin: auto;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 216px;
    gap: 4vw;
    padding: 40px 0 72px;
}
.document {
    display: grid;
    gap: 16px;
    grid-template-columns: minmax(0, 1fr);
    align-content: start;
}
h1 {
    font-size: clamp(32px, 4vw, 44px);
    line-height: 1.14;
    letter-spacing: -0.04em;
    font-weight: 650;
}
aside {
    position: sticky;
    top: 32px;
    align-self: start;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    max-height: calc(100dvh - 64px);
    overflow: auto;
}
.page-actions {
    padding: 0.25rem;
    display: grid;
    justify-items: start;
    gap: 2px;
}
.pager {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px;
}
.pager a,
.catalog a {
    background: var(--ui-bg-elevated);
    border: 1px solid var(--ui-border);
    border-radius: 12px;
    overflow: hidden;
    overflow-wrap: anywhere;
}
.pager a {
    padding: 24px;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
}
.pager a[rel='next'] {
    grid-column: 2;
    align-items: flex-end;
    text-align: right;
}
.pager span {
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: var(--ui-bg-elevated);
    width: 34px;
    height: 34px;
    margin-bottom: 16px;
}
.pager p,
.catalog p {
    margin-top: 6px;
    color: var(--ui-text-muted);
    font-size: 14px;
}
.pager a:hover,
.catalog a:hover {
    border-color: var(--ui-text-muted);
}
@media (max-width: 640px) {
    .pager {
        grid-template-columns: 1fr;
        gap: 12px;
    }
    .pager a[rel='next'] {
        grid-column: 1;
    }
}

.row {
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
}
.catalog {
    display: grid;
    gap: 16px;
    grid-template-columns: repeat(auto-fill, minmax(min(250px, 100%), 1fr));
    margin-top: 16px;
}
.catalog img {
    background: var(--ui-border);
    width: 100%;
    aspect-ratio: 16/9;
    object-fit: contain;
    border-bottom: 1px solid var(--ui-border);
}
.catalog a > div {
    padding: 16px;
}
.preview-dark,
.dark .preview-light {
    display: none;
}
:global(.dark .catalog .preview-dark) {
    display: block;
}
:global(.dark .catalog .preview-light) {
    display: none;
}
.catalog strong,
.pager strong {
    font-weight: 550;
}
@media (max-width: 1180px) {
    aside {
        display: none;
    }
    .layout {
        grid-template-columns: minmax(0, 1fr);
        padding-top: 24px;
    }
}
</style>
