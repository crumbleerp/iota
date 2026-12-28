<script setup>
import data from '../.cache/content/index.json'
const { pages, repo, version, start, catalog, brand } = data
const mode = useColorMode()
const route = useRoute()
const drawer = ref(false)
const searching = ref(false)
const groups = Object.entries(Object.groupBy(pages, (p) => p.group))
const menu = groups.map(([label, entries]) => [
    { type: 'label', label },
    ...entries.map((p) => ({ label: p.title, to: p.url, value: p.url, exact: true })),
])
const commands = groups.map(([label, entries]) => ({
    label,
    id: label,
    items: entries.map((p) => ({ label: p.title, value: p.url, keywords: p.keywords })),
}))
const top = [
    { label: 'Get started', to: start },
    { label: 'Components', to: catalog },
    { label: 'Design system', to: brand },
]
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
                storage-key="iota-docs-sidebar"
                :items="menu"
                :selected="route.path"
                :breakpoint="900"
                resizable
            >
                <template #header
                    ><div class="row">
                        <NuxtLink to="/" aria-label="Iota home"
                            ><img class="brandmark" :src="'/assets/logo-light.svg'" alt="Iota" /></NuxtLink
                        ><UIBadge size="xs" :label="'v' + version" variant="soft" /></div
                ></template>
                <template #toolbar>
                    <div class="toolbar">
                        <div class="desktop"><UIMenu :items="top" aria-label="Documentation sections" /></div>
                        <div class="compact">
                            <NuxtLink to="/"
                                ><img class="brandmark" :src="'/assets/logo-light.svg'" alt="Iota"
                            /></NuxtLink>
                        </div>
                        <div class="row">
                            <div class="desktop">
                                <UIButton
                                    size="sm"
                                    label="Search"
                                    icon="search"
                                    :kbds="['meta', 'K']"
                                    variant="outline"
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
                                @click="mode.preference = mode.value === 'dark' ? 'light' : 'dark'"
                            />
                            <UIButton size="sm" variant="ghost" label="GitHub" :to="repo" target="_blank" />
                        </div>
                    </div>
                </template>
                <NuxtPage :page-key="(r) => r.path" />
            </UISidebar>
        </div>
        <UIDialog v-model:open="searching" title="Search documentation">
            <template #body
                ><UICommandPalette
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
