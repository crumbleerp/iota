<script setup>
import { MOTION_QUERY, MOTION_SETTLE } from '../../src/runtime/ui.const'
import { preloadGuide } from './guides'
import { useMediaQuery } from '@vueuse/core'
import data from '../.cache/content/index.json'
const { pages, repo } = data
const resources = [
    { label: 'Releases', to: repo + '/releases' },
    { label: 'Report an issue', to: repo + '/issues/new/choose' },
    { label: 'GitHub', to: repo },
]
const socialImage = 'https://raw.githubusercontent.com/crumbleerp/iota/main/docs/assets/og.png'
const socialImageAlt = 'Iota — UI you can feel. A music player built with Iota components for Nuxt and Vue.'
useSeoMeta({
    ogSiteName: 'Iota',
    ogType: 'website',
    ogImage: socialImage,
    ogImageType: 'image/png',
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: socialImageAlt,
    twitterCard: 'summary_large_image',
    twitterImage: socialImage,
    twitterImageAlt: socialImageAlt,
})
const systemDark = useMediaQuery('(prefers-color-scheme: dark)')
useHead(() => ({
    link: [{ key: 'favicon', rel: 'icon', type: 'image/svg+xml', href: systemDark.value ? '/assets/symbol.svg' : '/assets/symbol-light.svg' }],
}))
const mode = useColorMode()
const reducedMotion = useMediaQuery(MOTION_QUERY)
watch(systemDark, () => {
    mode.preference = 'system'
})
let themeTransition
function toggleMode() {
    const next = mode.value === 'dark' ? 'light' : 'dark'
    const apply = () => {
        mode.preference = next === (systemDark.value ? 'dark' : 'light') ? 'system' : next
        return nextTick()
    }
    if (reducedMotion.value || !document.startViewTransition) return apply()

    const root = document.documentElement
    root.classList.add('theme-switching')
    root.style.setProperty('--theme-duration', `${MOTION_SETTLE}ms`)
    const transition = document.startViewTransition(apply)
    themeTransition = transition
    transition.finished.finally(() => {
        if (themeTransition !== transition) return
        themeTransition = undefined
        root.classList.remove('theme-switching')
        root.style.removeProperty('--theme-duration')
    })
}
const route = useRoute()
const navigationOpen = ref(false)
const searching = ref(false)
const groups = Object.entries(Object.groupBy(pages, (p) => p.group))
const icons = {
    'Getting started': 'rocket',
    Components: 'boxes-linked',
    Element: 'square-stack',
    Form: 'sliders-horizontal',
    Data: 'chart-bar',
    Navigation: 'map-pin',
    Overlay: 'layers',
    Pages: 'files',
}
const desktopGroups = ref(groups.filter(([, entries]) => entries.length > 1).map(([label]) => label))
const mobileGroups = ref([])
const expanded = computed({
    get: () => navigationOpen.value ? mobileGroups.value : desktopGroups.value,
    set: (value) => {
        if (navigationOpen.value) mobileGroups.value = value
        else desktopGroups.value = value
    },
})
watch(navigationOpen, (open) => {
    if (!open) return
    const current = pages.find((page) => page.url === route.path)
    mobileGroups.value = current ? [current.group] : []
})
const menu = groups.map(([label, entries]) => {
    const links = entries.map((p) => ({
        label: p.title,
        to: p.url,
        value: p.url,
        exact: true,
        onSelect: () => {
            navigationOpen.value = false
        },
    }))
    if (entries.length === 1) return { ...links[0], label, icon: icons[label] }
    return {
        label,
        icon: icons[label],
        value: label,
        children: links,
        onSelect(event) {
            event.preventDefault()
            expanded.value = expanded.value.includes(label)
                ? expanded.value.filter((key) => key !== label)
                : [...expanded.value, label]
        },
    }
})
const term = ref('')
watch(searching, (open) => {
    if (open) term.value = ''
})
const commands = ['Links', 'Results'].map((label) => ({
    label,
    id: label,
    items: pages.filter((page) => page.component === (label === 'Results')).map((page) => ({
        label: page.title,
        value: page.url,
        keywords: page.component ? page.keywords : [],
        ui: { itemLeadingIcon: 'size-4.5 text-muted self-start' },
        description: page.description,
        icon: icons[page.group],
    })),
    postFilter(query, items) {
        if (!query) return items
        const text = query.toLowerCase()
        const rank = ({ label }) => {
            const title = label.toLowerCase()
            if (title === text) return 0
            if (title.startsWith(text)) return 1
            return title.includes(text) ? 2 : 3
        }
        return items.toSorted((a, b) => rank(a) - rank(b))
    },
}))
function shortcuts(e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        searching.value = true
    }
}
onMounted(() => window.addEventListener('keydown', shortcuts))
onBeforeUnmount(() => window.removeEventListener('keydown', shortcuts))
watch(
    () => route.fullPath,
    () => {
        navigationOpen.value = false
        searching.value = false
    },
)
</script>
<template>
    <NuxtApp>
        <div class="shell">
            <UISidebar
                v-model:open="navigationOpen"
                title="Documentation"
                mobile-mode="inline"
                :breakpoint="768"
                storage-key="iota-docs-sidebar"
                :theme="{ content: route.path === '/' ? 'overflow-y-auto' : 'overflow-y-auto motion-safe:scroll-smooth', page: 'flex-auto overflow-visible' }"
                resizable
            >
                <template #header>
                    <SiteBrand />
                </template>
                <template #body="{ collapsed, mobile }">
                    <div class="navigation" @pointerover="preloadGuide" @focusin="preloadGuide">
                        <UIMenu
                            color="neutral"
                            v-model="expanded"
                            :items="menu"
                            :selected="route.path"
                            :collapsed="collapsed"
                            orientation="vertical"
                            type="multiple"
                            variant="solid"
                            :size="mobile ? 'md' : 'sm'"
                            tooltip
                            popover
                            aria-label="Documentation"
                        />
                    </div>
                </template>
                <template #toolbar>
                    <div class="toolbar">
                        <SiteBrand class="mobile-brand" @home="navigationOpen = false" />
                        <div class="row">
                            <div class="desktop">
                                <UIButton
                                    size="sm"
                                    label="Search"
                                    icon="search"
                                    :kbds="['meta', 'K']"
                                    variant="soft"
                                    color="neutral"
                                    @click="searching = true"
                                />
                            </div>
                            <div class="compact">
                                <UIButton
                                    size="sm"
                                    icon="search"
                                    aria-label="Search"
                                    variant="ghost"
                                    @click="searching = true"
                                />
                            </div>
                            <UIButton
                                size="sm"
                                variant="ghost"
                                aria-label="Toggle color mode"
                                icon="sun"
                                @click="toggleMode"
                            />
                            <UIButton class="repository" size="sm" variant="ghost" label="GitHub" :to="repo" target="_blank" />
                        </div>
                    </div>
                </template>
                <div class="site-layout">
                    <NuxtPage :page-key="(r) => r.path" />
                    <footer class="site-footer">
                        <UISeparator decorative />
                        <div class="row footer-links">
                            <SiteBrand />
                            <SiteCredit />
                            <nav class="row" aria-label="Project links">
                                <UIButton
                                    v-for="link in resources"
                                    :key="link.label"
                                    v-bind="link"
                                    color="neutral"
                                    variant="ghost"
                                    size="sm"
                                    target="_blank"
                                />
                            </nav>
                        </div>
                    </footer>
                </div>
            </UISidebar>
        </div>
        <UIDialog v-model:open="searching" title="Search documentation" :theme="{ content: 'max-w-3xl' }">
            <template #content>
                <UICommandPalette
                    v-model:search-term="term"
                    placeholder="Search documentation…"
                    close
                    :theme="{ root: 'h-[min(28rem,70dvh)]', list: 'max-h-none', empty: 'm-auto', header: 'px-2 py-1.5', label: 'font-semibold text-default' }"
                    :groups="commands"
                    value-key="value"
                    @update:model-value="(url) => url && navigateTo(url)"
                    @close="searching = false"
                >
                    <template #group="{ group, index }">
                        <UISeparator v-if="index" decorative class="mb-3" />
                        {{ group.label }}
                    </template>
                    <template #item="{ item, group }">
                        <UITitle
                            inline compact size="inherit"
                            :orientation="group.id === 'Links' ? 'horizontal' : 'vertical'"
                            :theme="{ root: 'flex-1', description: 'truncate text-muted font-normal' }"
                        >
                            <template #title>
                                <span v-if="group.id === 'Results'" class="text-muted">Components › </span>
                                <SearchMatch :text="item.label" :term="term" />
                            </template>
                            <template #description><SearchMatch :text="item.description" :term="term" /></template>
                        </UITitle>
                    </template>
                </UICommandPalette>
            </template>
        </UIDialog>
    </NuxtApp>
</template>
<style>
html.theme-switching::view-transition {
    pointer-events: none;
}
html.theme-switching::view-transition-group(root),
html.theme-switching::view-transition-old(root),
html.theme-switching::view-transition-new(root) {
    animation-duration: var(--theme-duration);
    animation-timing-function: linear;
}
.shell {
    height: 100dvh;
}
.row,
.toolbar {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-width: 0;
}
.toolbar {
    flex: 1;
    justify-content: flex-end;
}
.toolbar > .mobile-brand {
    margin-right: auto;
}
.site-layout {
    display: flex;
    flex-direction: column;
    min-height: 100%;
}
.site-layout > * {
    flex-shrink: 0;
}
.site-footer {
    container-type: inline-size;
    margin-top: auto;
}
.footer-links {
    display: grid;
    grid-template-columns: minmax(max-content, 1fr) auto minmax(max-content, 1fr);
    justify-items: center;
    padding: 16px;
}
.footer-links > :first-child {
    justify-self: start;
}
.footer-links nav {
    justify-self: end;
    flex-wrap: wrap;
}
@container (max-width: 820px) {
    .footer-links {
        grid-template-columns: 1fr;
    }
    .footer-links > :first-child {
        justify-self: center;
    }
    .footer-links nav {
        justify-self: center;
        justify-content: center;
    }
}
.navigation {
    padding: 0 6px 12px;
}
.compact {
    display: none;
}
@media (max-width: 1050px) {
    .desktop {
        display: none;
    }
    .compact {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
}
@media (min-width: 768px) {
    .toolbar > .mobile-brand {
        display: none;
    }
}
@media (max-width: 374px) {
    .repository {
        display: none;
    }
}
</style>
