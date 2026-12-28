import { computed, shallowRef } from 'vue'
import type { Notification } from './Notification.types'

/** Create an isolated notification queue. Mounted alerts remain until their exit completes. */
export function createNotifications(): ReturnType<typeof createQueue> {
    return createQueue()
}

/**
 *
 */
function createQueue() {
    const entries = shallowRef<Notification.Entry[]>([])
    const mounted = new Set<number>()
    let serial = 0

    const methods = {
        resolve(input: string | Notification.Options) {
            return typeof input === 'string' ? { title: input } : input
        },
        add(input: string | Notification.Options) {
            const options = methods.resolve(input)
            const id = options.id ?? `notification-${++serial}`
            const current = entries.value.find(item => item.id === id && item.open)
            if (current) return methods.replace(current, { ...current.options, ...options })
            const entry = { id, key: ++serial, revision: 0, open: true, options }
            entries.value = [...entries.value, entry]
            return entry
        },
        replace(entry: Notification.Entry, options: Notification.Options) {
            const next = { ...entry, options, revision: entry.revision + 1, open: true }
            entries.value = entries.value.map(item => item === entry ? next : item)
            return next
        },
        update(id: Notification.Entry['id'], options: Notification.Options) {
            const current = entries.value.findLast(item => item.id === id)
            if (current) return methods.replace(current, { ...current.options, ...options })
        },
        remove(id: Notification.Entry['id']) {
            const current = entries.value.find(item => item.id === id && item.open)
            if (!current) return
            entries.value = entries.value.map(item => item === current ? { ...item, open: false } : item)
            try {
                current.options['onUpdate:open']?.(false)
            } finally {
                if (!mounted.has(current.key)) methods.finish(current.key)
            }
        },
        finish(key: number) {
            entries.value = entries.value.filter(item => item.key !== key || item.open)
        },
        clear() {
            for (const entry of entries.value) if (entry.open) methods.remove(entry.id)
        },
        async promise<T>(task: Promise<T>, options: Notification.Task<T>) {
            const entry = methods.add({ duration: 0, loading: true, ...methods.resolve(options.loading) })
            let result: T
            try {
                result = await task
            } catch (error) {
                methods.settle(entry, typeof options.error === 'function' ? options.error(error) : options.error, 'error')
                throw error
            }
            methods.settle(entry, typeof options.success === 'function' ? options.success(result) : options.success, 'success')
            return result
        },
        settle(entry: Notification.Entry, input: string | Notification.Options | undefined, color: 'success' | 'error') {
            if (!entries.value.includes(entry)) return
            if (input === undefined) return methods.remove(entry.id)
            methods.replace(entry, Object.assign({ color, icon: color === 'success' ? 'check' as const : 'x' as const }, methods.resolve(input)))
        },
        attach(key: number) {
            mounted.add(key)
        },
        detach(key: number) {
            mounted.delete(key)
            methods.finish(key)
        },
    }
    return {
        notifications: computed<Notification.Entry[]>(() => entries.value.filter(item => item.open)),
        add: methods.add, update: methods.update, remove: methods.remove, clear: methods.clear, promise: methods.promise,
        group: { entries, attach: methods.attach, detach: methods.detach, finish: methods.finish },
    }
}
