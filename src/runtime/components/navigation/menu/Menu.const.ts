import type { Menu as Navigation } from './Menu.types'

/** Wait for a second pointer click before selecting a branch. */
export const MENU_DOUBLE_CLICK = 200

/** Nested workspace navigation used across menu examples. */
export const MENU_ITEMS: Navigation.Item[] = [
    { label: 'Overview', icon: 'layers', to: '#overview', active: true },
    {
        label: 'Projects', value: 'projects',
        icon: { name: 'folder', speed: 2 },
        activeIcon: { name: 'folder', state: 'open', speed: 2 },
        children: [
            { label: 'Catalog', description: 'Production', icon: 'globe', to: '#catalog' },
            { label: 'Dashboard', description: 'Preview', icon: 'gauge', to: '#dashboard' },
            { label: 'Infrastructure', icon: 'database', children: [{ label: 'Backups' }, { label: 'Storage' }] },
        ],
    },
    {
        label: 'Activity', icon: 'activity', value: 'activity',
        children: [{ label: 'Deployments', icon: 'upload' }, { label: 'Alerts', icon: 'bell' }],
    },
    { label: 'Settings', icon: 'settings', to: '#settings' },
]

/** Shared identity and keyboard hints for menu-based controls. */
export const MENU_PEOPLE: Navigation.Item[] = [
    { label: 'Mira', value: 'mira', tooltip: 'Mira Chen', chip: { color: 'success' }, avatar: { alt: 'Mira Chen', color: 'info' }, kbds: ['meta', '1'] },
    {
        label: 'Team', value: 'team', badge: 3, kbds: ['meta', '2'],
        avatar: [{ alt: 'Alex Kim', color: 'success' }, { alt: 'Sam Lee', color: 'warning' }, { alt: 'Noa Park', color: 'error' }],
    },
]
