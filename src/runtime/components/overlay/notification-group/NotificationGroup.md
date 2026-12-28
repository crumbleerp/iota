# NotificationGroup

The application mounts one group in a Container. Use `useNotifications()` in setup to publish messages from any descendant. In a standalone app, mount the group once near the root.

```vue
<UINotificationGroup position="bottom-right" :max="3" :duration="6000" :expand="false" />
```

Choose top or bottom with left, center or right alignment. The default limit is five. Additional messages wait for a visible message to finish closing before their timers start. A collapsed stack expands on hover or keyboard focus.

## Managing the queue

```ts
const notices = useNotifications()
const { id } = notices.add({ id: 'sync', title: 'Syncing', loading: true, duration: 0 })
notices.update(id, { title: 'Synced', loading: false, color: 'success', duration: 3000 })
```

Adding the same id updates the existing message and restarts its countdown. Use `notices.remove(id)` to dismiss one message or `notices.clear()` to empty the queue. Read `notices.notifications.value` for open and queued messages.

## Async work

```ts
const notices = useNotifications()
await notices.promise(deploy(), {
    loading: 'Deploying',
    success: revision => ({ title: 'Deployed', description: String(revision) }),
    error: 'Deployment failed',
})
```

The promise returns the original result and rethrows failures. Dismissing a loading message prevents its result from reopening it.

## Dismissal

```ts
notices.add({
    title: 'Review requested',
    'onUpdate:open': open => { if (!open) markAsRead() },
})
```
