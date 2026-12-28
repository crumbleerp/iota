<script setup>
import { pages, repo, catalog } from '../../.cache/content/index.json'
const route = useRoute()
const index = pages.findIndex((p) => p.url === route.path.replace(/\/?$/, '/'))
if (index < 0) throw createError({ statusCode: 404, statusMessage: 'Page not found' })
const page = pages[index]
const files = import.meta.glob('../../.cache/content/*.json', { import: 'default' })
const { data: guide } = await useAsyncData('guide-' + index, () => files['../../.cache/content/' + index + '.json']())
const mode = useColorMode()
const story = ref(guide.value.items?.[0]?.value)
const article = ref()
const height = ref(270)
const groups = Object.entries(
    Object.groupBy(
        pages.filter((p) => p.component),
        (p) => p.group,
    ),
)
const toc = guide.value.headings.map((h) => ({ label: h.label, to: '#' + h.id }))
useHead({ title: page.title + ' · Iota', link: [{ rel: 'canonical', href: 'https://iota.xlsft.com' + page.url }] })
let observer
function measure(event) {
    observer?.disconnect()
    const body = event.target.contentDocument?.body
    if (!body) return
    height.value = 270
    observer = new ResizeObserver(() => {
        const demo = body.querySelector('.story-demo')
        if (demo) height.value = Math.min(680, Math.max(270, demo.scrollHeight))
    })
    observer.observe(body)
}
onBeforeUnmount(() => observer?.disconnect())
onMounted(() => {
    article.value.closest('[data-slot="page"]')?.scrollTo(0, 0)
    article.value.querySelectorAll('.guide h2,.guide h3').forEach((el, i) => {
        if (guide.value.headings[i]) el.id = guide.value.headings[i].id
    })
    if (route.hash) document.getElementById(route.hash.slice(1))?.scrollIntoView()
})
</script>
<template>
    <UIContainer>
        <div class="layout">
            <article ref="article">
                <div class="row">
                    <UIBadge :label="page.group" variant="soft" />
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
                <UIMarkdown v-if="guide.intro" :value="guide.intro" />
                <UICard v-if="guide.items">
                    <template #header
                        ><div class="row">
                            <div class="selector">
                                <UISelect
                                    v-model="story"
                                    aria-label="Example"
                                    :items="guide.items"
                                    value-key="value"
                                    size="sm"
                                />
                            </div>
                            <UIButton
                                :to="'/storybook/?path=/story/' + story"
                                target="_blank"
                                label="Storybook"
                                size="sm"
                                variant="ghost"
                            /></div
                    ></template>
                    <ClientOnly
                        ><iframe
                            :title="page.title + ' preview'"
                            :height="height"
                            :src="
                                '/storybook/iframe.html?embed=1&viewMode=story&id=' +
                                story +
                                '&globals=theme:' +
                                mode.value
                            "
                            @load="measure"
                    /></ClientOnly>
                </UICard>
                <div v-if="page.url === catalog" class="catalog">
                    <UICard v-for="[name, entries] of groups" :key="name" :title="name"
                        ><UIMenu orientation="vertical" :items="entries.map((p) => ({ label: p.title, to: p.url }))"
                    /></UICard>
                </div>
                <div v-if="guide.content" class="guide"><UIMarkdown :value="guide.content" /></div>
                <UISeparator />
                <div class="pager">
                    <UIButton
                        v-if="index"
                        :to="pages[index - 1].url"
                        :label="pages[index - 1].title"
                        variant="outline"
                        size="sm"
                    />
                    <UIButton
                        v-if="pages[index + 1]"
                        :to="pages[index + 1].url"
                        :label="pages[index + 1].title"
                        variant="outline"
                        size="sm"
                    />
                </div>
            </article>
            <aside>
                <UITitle v-if="toc.length" title="On this page" size="sm" />
                <UIMenu v-if="toc.length" orientation="vertical" :items="toc" aria-label="On this page" />
                <UISeparator v-if="toc.length" />
                <UIButton
                    variant="ghost"
                    size="sm"
                    label="Report an issue"
                    :to="repo + '/issues/new/choose'"
                    target="_blank"
                />
                <UIButton
                    v-if="guide.file"
                    variant="ghost"
                    size="sm"
                    label="Edit this page"
                    :to="repo + '/edit/main/' + guide.file + '.md'"
                    target="_blank"
                />
            </aside>
        </div>
    </UIContainer>
</template>
<style scoped>
.layout {
    max-width: 1110px;
    margin: auto;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 216px;
    gap: 4vw;
    padding: 40px 0 72px;
}
article {
    display: grid;
    gap: 20px;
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
    gap: 12px;
    max-height: calc(100dvh - 130px);
    overflow: auto;
}
iframe {
    width: 100%;
    border: 0;
}
.selector {
    min-width: 0;
    flex: 1;
}
.pager,
.row {
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
}
.catalog {
    display: grid;
    gap: 16px;
    grid-template-columns: repeat(auto-fit, minmax(min(250px, 100%), 1fr));
    align-items: start;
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
