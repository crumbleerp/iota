<script setup>
import { MOTION_QUERY, MOTION_SETTLE } from '../../src/runtime/ui.const'
import { preloadGuide } from './guides'
import { useMediaQuery } from '@vueuse/core'
import data from '../.cache/content/index.json'
const { pages, repo, version } = data
const resources = [
    { label: 'Releases', to: repo + '/releases' },
    { label: 'Report an issue', to: repo + '/issues/new/choose' },
    { label: 'GitHub', to: repo },
]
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
const drawer = ref(false)
const touch = useMediaQuery('(pointer: coarse) and (hover: none)')
const compactDesktop = useMediaQuery('(max-width: 720px) and (pointer: fine)')
const collapsed = ref(false)
watch(
    compactDesktop,
    (compact) => {
        collapsed.value = compact
    },
    { immediate: true },
)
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
const expanded = ref(groups.filter(([, entries]) => entries.length > 1).map(([label]) => label))
const menu = groups.map(([label, entries]) => {
    const links = entries.map((p) => ({
        label: p.title,
        to: p.url,
        value: p.url,
        exact: true,
        onSelect: () => {
            drawer.value = false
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
        drawer.value = false
        searching.value = false
    },
)
</script>
<template>
    <NuxtApp>
        <div class="shell">
            <UISidebar
                v-model:open="drawer"
                title="Documentation"
                variant="floating"
                v-model:collapsed="collapsed"
                :breakpoint="touch ? 640 : 0"
                storage-key="iota-docs-sidebar"
                :theme="{ content: 'overflow-y-auto motion-safe:scroll-smooth', page: 'flex-auto overflow-visible' }"
                resizable
            >
                <template #header>
                    <div class="row identity">
                        <UIButton
                            to="/"
                            aria-label="Iota home"
                            color="neutral"
                            variant="ghost"
                            size="sm"
                            @click="drawer = false"
                        >
                            <img class="brandmark" src="../../assets/logo-light.svg" alt="Iota" />
                        </UIButton>
                        <UIBadge color="neutral" size="sm" :label="'v' + version" variant="soft" />
                        <div v-if="drawer" class="dismiss">
                            <UIButton
                                icon="x"
                                variant="ghost"
                                size="sm"
                                aria-label="Close sidebar"
                                @click="drawer = false"
                            />
                        </div>
                    </div>
                </template>
                <template #body="{ collapsed }">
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
                            size="sm"
                            tooltip
                            popover
                            aria-label="Documentation"
                        />
                    </div>
                </template>
                <template #toolbar>
                    <div class="toolbar">
                        <div class="compact">
                            <UIButton
                                to="/"
                                aria-label="Iota home"
                                color="neutral"
                                variant="ghost"
                                size="sm"
                                @click="drawer = false"
                            >
                                <img class="brandmark" src="../../assets/logo-light.svg" alt="Iota" />
                            </UIButton>
                        </div>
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
                            <UIButton size="sm" variant="ghost" label="GitHub" :to="repo" target="_blank" />
                        </div>
                    </div>
                </template>
                <div class="site-layout">
                    <NuxtPage :page-key="(r) => r.path" />
                    <footer class="site-footer">
                        <UISeparator decorative />
                        <div class="row footer-links">
                            <div class="row">
                                <UIButton to="/" aria-label="Iota home" color="neutral" variant="ghost" size="sm">
                                    <img class="brandmark" src="../../assets/logo-light.svg" alt="Iota" />
                                </UIButton>
                                <span class="text-base text-muted">v{{ version }}</span>
                            </div>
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
.toolbar > .compact {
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
    margin-top: auto;
    padding: 0 16px;
}
.footer-links {
    justify-content: space-between;
    padding: 16px 0;
}
.footer-links,
.footer-links nav {
    flex-wrap: wrap;
}
.navigation {
    padding: 0 6px 12px;
}
.dismiss {
    margin-left: auto;
}
.brandmark {
    margin-bottom: 2px;
    width: 60px;
}
.dark .brandmark {
    content: url(../../assets/logo.svg);
}
.compact {
    display: none;
}
@media (max-width: 1050px) {
    .desktop {
        display: none;
    }
    .compact {
        display: block;
    }
}
</style>
