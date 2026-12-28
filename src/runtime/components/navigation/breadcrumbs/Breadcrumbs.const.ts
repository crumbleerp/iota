import type { Breadcrumbs } from './Breadcrumbs.types'

/** Workspace path shared by the interactive examples. */
export const BREADCRUMBS_ITEMS: Breadcrumbs.Item[] = [
    { label: 'Workspace', icon: 'layers', to: '#workspace' },
    { label: 'Projects', icon: { name: 'folder', state: 'open', speed: 2 }, to: '#projects' },
    { label: 'Catalog', icon: 'globe' },
]
