import { describe, expect, it, vi } from 'vitest'
import { createNotifications } from '../src/runtime/components/overlay/notification/Notification.utils'

describe('Notifications', () => {
    it('refreshes a duplicate id in place without changing queue order', () => {
        const controller = createNotifications()
        const first = controller.add({ id: 0, title: 'Saving' })
        const second = controller.add('Next')
        const updated = controller.add({ id: 0, title: 'Saved' })
        expect(updated.key).toBe(first.key)
        expect(updated.revision).toBe(1)
        expect(controller.notifications.value).toEqual([updated, second])
    })

    it('keeps the leaving element mounted and ignores stale completion', () => {
        const controller = createNotifications()
        const callback = vi.fn()
        const first = controller.add({ id: 'sync', 'onUpdate:open': callback })
        controller.group.attach(first.key)
        controller.remove(first.id)
        controller.remove(first.id)
        expect(callback).toHaveBeenCalledExactlyOnceWith(false)
        expect(controller.notifications.value).toHaveLength(0)
        expect(controller.group.entries.value[0]?.open).toBe(false)
        const next = controller.add({ id: first.id, title: 'New' })
        controller.group.finish(first.key)
        expect(controller.group.entries.value).toEqual([next])
    })

    it('clears queued messages immediately and finishes mounted messages on detach', () => {
        const controller = createNotifications()
        const first = controller.add('One')
        controller.group.attach(first.key)
        controller.add('Two')
        controller.clear()
        expect(controller.group.entries.value).toHaveLength(1)
        controller.group.detach(first.key)
        expect(controller.group.entries.value).toHaveLength(0)
    })

    it('preserves the task result and replaces the loading state', async () => {
        const controller = createNotifications()
        const task = controller.promise(Promise.resolve(42), { loading: 'Deploying', success: String })
        expect(controller.notifications.value[0]?.options.loading).toBe(true)
        await expect(task).resolves.toBe(42)
        expect(controller.notifications.value[0]?.options).toMatchObject({ color: 'success', title: '42' })
        expect(controller.notifications.value[0]?.options.loading).toBeUndefined()
    })

    it('rethrows errors after showing the failure', async () => {
        const controller = createNotifications()
        const task = controller.promise(Promise.reject(new Error('Timeout')), { loading: 'Sending', error: 'Failed' })
        await expect(task).rejects.toThrow('Timeout')
        expect(controller.notifications.value[0]?.options).toMatchObject({ color: 'error', title: 'Failed' })
    })

    it('prevents stale task results from replacing edits or reviving dismissed messages', async () => {
        const controller = createNotifications()
        const task = controller.promise(Promise.resolve(), { loading: { id: 1 }, success: 'Late' })
        controller.update(1, { title: 'Edited' })
        const dismissed = controller.promise(Promise.resolve(), { loading: { id: 2 }, success: 'Late' })
        controller.remove(2)
        await Promise.all([task, dismissed])
        expect(controller.notifications.value.map(item => item.options.title)).toEqual(['Edited'])
    })
})
