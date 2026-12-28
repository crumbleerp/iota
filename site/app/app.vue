<script setup>
import { preloadGuide } from './guides'
import { useMediaQuery } from '@vueuse/core'
import data from '../.cache/content/index.json'
const { pages, repo, version, start, catalog } = data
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
watch(systemDark, () => {
    mode.preference = 'system'
})
function toggleMode() {
    const next = mode.value === 'dark' ? 'light' : 'dark'
    mode.preference = next === (systemDark.value ? 'dark' : 'light') ? 'system' : next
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
const commands = groups.map(([label, entries]) => ({
    label,
    id: label,
    items: entries.map((p) => ({ label: p.title, value: p.url, keywords: p.keywords })),
}))
const top = computed(() => [
    { label: 'Get started', to: start, active: route.path.startsWith('/docs/getting-started/') },
    { label: 'Components', to: catalog, active: route.path.startsWith(catalog) },
])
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
                            <span class="wordmark"><img class="brandmark" src="../../assets/logo-light.svg" alt="Iota" /></span>
                        </UIButton>
                        <UIBadge color="neutral" size="xs" :label="'v' + version" variant="soft" />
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
                        <div class="desktop">
                            <UIMenu
                                color="neutral"
                                variant="solid"
                                :items="top"
                                aria-label="Documentation sections"
                            />
                        </div>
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
                            <div class="row identity">
                                <UIButton to="/" aria-label="Iota home" color="neutral" variant="ghost" size="sm">
                                    <span class="wordmark"><img class="brandmark" src="../../assets/logo-light.svg" alt="Iota" /></span>
                                </UIButton>
                                <span class="text-sm text-muted">v{{ version }}</span>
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
        <UIDialog v-model:open="searching" title="Search documentation">
            <template #body
                ><UICommandPalette
                    color="neutral"
                    :groups="commands"
                    value-key="value"
                    @update:model-value="(url) => url && navigateTo(url)"
                    @close="searching = false"
            /></template>
        </UIDialog>
    </NuxtApp>
</template>
<style>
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
    justify-content: space-between;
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
.identity {
    align-items: baseline;
}
.wordmark {
    font-size: 0;
    line-height: 0;
}
.wordmark .brandmark {
    display: inline;
    /* The wordmark baseline is at y=40 in the 135 × 50 viewBox. */
    vertical-align: calc(-60px * 10 / 135);
}
.dismiss {
    align-self: center;
    margin-left: auto;
}
.brandmark {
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
