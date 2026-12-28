# Tooltip

Explain an already labelled action on hover or keyboard focus. Keep essential information visible elsewhere. Use `UIPopover` when the content needs interactive controls.

## Usage

```vue
<UITooltip text="View deployment history" location="top" arrow>
    <UIButton icon="activity" to="/activity" aria-label="Deployment history" />
</UITooltip>
```

## Keyboard shortcut

Pass each key separately. The built-in `UIKbd` labels adapt to the platform. The page owns registration of the shortcut.

```vue
<UITooltip text="Open settings" :kbds="['meta', ',']" location="bottom end">
    <UIButton label="Settings" icon="settings" variant="ghost" to="/settings" />
</UITooltip>
```

## Implementation notes

- Set `color` for a semantic surface. Put the meaning in `text` as well.
- `open-delay` and `close-delay` are measured in milliseconds. For a hover tooltip, `open-delay` takes priority over `delay-duration`.
- Use `#content` to replace the default text and shortcut layout. `v-model:open` lets an external action control visibility.
- A disabled button cannot receive keyboard focus. Attach the tooltip to a focusable wrapper and make the reason for unavailability accessible.
