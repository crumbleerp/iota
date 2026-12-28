import type { CommandPalette } from './CommandPalette.types'

/** Shared commands for embedded and standalone examples. */
export const COMMAND_PALETTE_ITEMS: CommandPalette.Item[] = [
    { label: 'Overview', value: 'overview', icon: 'layers', keywords: ['home'], kbds: ['meta', '1'] },
    { label: 'Projects', value: 'projects', icon: 'folder', placeholder: 'Find a project…', children: [
        { label: 'Catalog', value: 'catalog', icon: 'globe', description: 'Production' },
        { label: 'Dashboard', value: 'dashboard', icon: 'gauge', description: 'Preview' },
        { label: 'Infrastructure', value: 'infra', icon: 'database' },
    ] },
    { label: 'Notifications', value: 'notifications', icon: 'bell', badge: 3 },
    { label: 'Settings', value: 'settings', icon: 'settings', kbds: ['meta', ','] },
]

/** Include a disabled command and a searchable teammate. */
export const COMMAND_PALETTE_GROUPS: CommandPalette.Group[] = [
    { id: 'navigation', label: 'Navigation', items: COMMAND_PALETTE_ITEMS },
    { id: 'team', label: 'Team', items: [
        { label: 'Mira Chen', avatar: { alt: 'Mira Chen', color: 'info' }, value: 'mira', keywords: ['design'] },
        { label: 'Invite teammate', icon: 'plus', disabled: true, value: 'invite' },
    ] },
]
