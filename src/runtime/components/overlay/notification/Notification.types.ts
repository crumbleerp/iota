import type { Alert } from '../../element/alert/Alert.types'
import type Progress from '../../element/progress/Progress.vue'
import type { VNode } from 'vue'

/** Options and lifecycle of an individual notification. */
export namespace Notification {
    /** The same controls as Alert with timed dismissal and rich text. */
    export interface Props<Name extends UI.Icon.Name = UI.Icon.Name> extends Omit<Alert.Props<Name>, 'title' | 'description' | 'actions'> {
        title?: string | VNode
        description?: string | VNode
        duration?: number
        loading?: boolean
        progress?: boolean | Pick<InstanceType<typeof Progress>['$props'], 'size' | 'color' | 'theme'>
        pauseOnInteraction?: boolean
        type?: 'foreground' | 'background'
        actions?: (NonNullable<Alert.Props['actions']>[number] & { closeOnClick?: boolean })[]
    }

    /** Reuse an id to update an existing notification and restart its timer. */
    export interface Options extends Props {
        id?: string | number
        'onUpdate:open'?: (open: boolean) => void
    }

    /** A unique instance distinguishes a stale close or promise from a replacement. */
    export interface Entry {
        id: string | number
        key: number
        revision: number
        open: boolean
        options: Options
    }

    /** Resolve the busy state in place, or dismiss it when a branch is omitted. */
    export interface Task<T> {
        loading: string | Options
        success?: string | Options | ((value: T) => string | Options)
        error?: string | Options | ((reason: unknown) => string | Options)
    }
}
