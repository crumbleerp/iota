import type { Tabs } from './Tabs.types'

/** Workspace panels shared by the tab examples. */
export const TABS_ITEMS: Tabs.Item[] = [
    { label: 'Overview', value: 'overview', icon: 'layers', content: 'Production is serving revision 42.' },
    { label: 'Activity', value: 'activity', icon: 'activity', content: 'Revision 42 was deployed to Frankfurt.' },
    { label: 'Settings', value: 'settings', icon: 'settings', content: 'Automatic deployments are enabled.' },
]
