import type { Tree } from './Tree.types'

/** Workspace files shared across the tree examples. */
export const TREE_ITEMS: Tree.Item[] = [
    {
        label: 'app', defaultExpanded: true, children: [
            { label: 'components', children: [{ label: 'Header.vue' }, { label: 'Sidebar.vue' }] },
            { label: 'pages', defaultExpanded: true, children: [{ label: 'index.vue' }, { label: 'settings.vue' }] },
            { label: 'app.vue' },
        ],
    },
    { label: 'public', children: [{ label: 'favicon.ico' }, { label: 'logo.svg' }] },
    { label: 'nuxt.config.ts', icon: 'settings' },
    { label: 'README.md' },
]
