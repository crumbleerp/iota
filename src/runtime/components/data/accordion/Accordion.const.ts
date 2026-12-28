import type { Accordion } from './Accordion.types'

/** Stable keys let the examples retain panel state when the order changes. */
export const ACCORDION_ITEMS: Accordion.Item[] = [
    {
        value: 'project', label: 'Project files', icon: { name: 'folder', state: 'closed', speed: 2 },
        activeIcon: { name: 'folder', state: 'open', speed: 2 },
        content: 'The catalog service builds from the dashboard directory. Changes outside this directory do not trigger a deployment.',
    },
    {
        value: 'domains', label: 'Domains', icon: 'globe',
        content: 'Production serves catalog.example.com. Each preview gets its own address until the branch is deleted.',
    },
    {
        value: 'backups', label: 'Backups', icon: 'database',
        content: 'A snapshot runs every night at 02:00 UTC. You can restore any of the last seven snapshots into a separate database.',
    },
]
