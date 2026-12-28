import { CHECKBOX_VARIANTS } from '../checkbox/Checkbox.const'

/** The group also supports connected rows. */
export const CHECKBOX_GROUP_VARIANTS = [...CHECKBOX_VARIANTS, 'table'] as const

/** Deployment channels for the group examples. */
export const CHECKBOX_GROUP_ITEMS = [
    { label: 'Email', description: 'Send a release summary.', value: 'email' },
    { label: 'Push', description: 'Notify this device.', value: 'push' },
    { label: 'Inbox', description: 'Keep a copy in the dashboard.', value: 'inbox' },
]
