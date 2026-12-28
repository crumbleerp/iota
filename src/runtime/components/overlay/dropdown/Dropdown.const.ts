import type { Menu } from '../../navigation/menu/Menu.types'

/** Grouped environment actions and nested links. */
export const DROPDOWN_ITEMS: Menu.Item[][] = [
    [{ label: 'Environment', type: 'label' }, { label: 'Staging' }, { label: 'Production' }],
    [{ label: 'More', children: [{ label: 'Settings' }, { label: 'Logs' }] }],
]

/** Default behavior shared by dropdown and context menus. */
export const DROPDOWN_DEFAULTS = {
    open: undefined, arrow: undefined, modal: true, dismissible: true, externalIcon: true,
    portal: true, autofocus: true, unmountOnHide: true, collapsible: true,
} as const
