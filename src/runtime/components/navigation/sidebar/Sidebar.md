# Sidebar

Place the sidebar in a container with a defined height. The default slot holds the page. The toolbar stays above the scrolling page, and the navigation scrolls between its header and footer.

```vue
<script setup lang="ts">
const selected = ref('Catalog')
const expanded = ref(['Projects'])
const collapsed = ref(false)
const items = [
    { label: 'Overview', icon: 'layers' as const },
    {
        label: 'Projects', value: 'Projects', icon: 'folder' as const,
        children: [{ label: 'Catalog' }, { label: 'Dashboard' }],
    },
]
</script>

<template>
    <div class="h-dvh">
        <UISidebar
            v-model:selected="selected"
            v-model:expanded="expanded"
            v-model:collapsed="collapsed"
            title="iota" description="Workspace"
            :items="items" :user="{ name: 'Mira Chen', avatar: { color: 'neutral' } }"
            inset
        >
            <template #toolbar><UITitle :title="selected" /></template>
            <NuxtPage />
        </UISidebar>
    </div>
</template>
```

## Layout

The default `sidebar` variant shares an edge with the workspace. Use `floating` for a detached panel or `mobile` to always use Drawer. Below the container breakpoint (640 px by default) both desktop variants switch to Drawer. Set `mobile-mode="inline"` to show navigation in place of the page below the toolbar. Bind `v-model:open` for mobile navigation and `v-model:collapsed` for the desktop rail.

`inset` frames the toolbar and the entire page together. It works independently of the sidebar variant and side.

```vue
<UISidebar variant="floating" side="right" inset resizable
    :min-width="216" :max-width="360" storage-key="project-navigation">
    <template #header><UITitle title="Files" /></template>
    <template #body="{ collapsed }">
        <UIMenu :items="items" :collapsed="collapsed" orientation="vertical" tooltip popover />
    </template>
    <template #footer="{ collapsed }">
        <UIUser v-if="!collapsed" name="Mira Chen" />
    </template>
    <NuxtPage />
</UISidebar>
```

Use the inner edge or the arrow keys to resize. Home and End move to the minimum and maximum widths. Bind `v-model:width` for a controlled width. A unique `storage-key` remembers width and collapse state on this device.

The `body` slot also receives `mobile` and `close` for custom navigation such as Tree. The built-in menu uses `items` and accepts Menu options via `menu`.
