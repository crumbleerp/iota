import type Tooltip from './Tooltip.vue'

/** Optional tooltip for a control or navigation item. Use true for the accessible label. */
export interface Hint {
    tooltip?: boolean | string | InstanceType<typeof Tooltip>['$props']
}
