# Notification

Use a notification for a brief update. It shares Alert's title, description, avatar, icons, actions, slots and dismissal transition.

```vue
<UINotification
    v-model:open="open"
    title="Deployment complete"
    description="Revision 42 is live in Frankfurt."
    icon="check"
    color="success"
    :duration="6000"
/>
```

## Timing

The default lifetime is five seconds. Hovering the message, focusing a control or switching browser tabs pauses the countdown. Set `pause-on-interaction` to false to keep counting during hover and focus. Use `duration="0"` with a numeric binding for persistent messages.

```vue
<UINotification
    title="Review requested"
    :avatar="{ alt: 'Mira Chen' }"
    :duration="0"
    :actions="[{ label: 'Review', onClick: review, closeOnClick: false }]"
/>
```

## Progress and accessibility

Pass `:progress="false"` to hide the timer or supply Progress settings. Use `type="foreground"` for urgent updates. Routine messages use a polite status region. Errors announce immediately.

```vue
<UINotification title="Reconnecting" :progress="{ color: 'warning', size: 'sm' }">
    <template #description>Retrying in <strong>five seconds</strong>.</template>
</UINotification>
```
