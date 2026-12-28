# Kbd

Show one key per keycap. Use `meta` for the primary platform modifier so the same shortcut reads as Command on Apple devices and Ctrl elsewhere.

## Usage

```vue
<span class="inline-flex items-center gap-1">
    <UIKbd value="meta" />
    <UIKbd value="K" />
</span>
```

## Custom label

Keep `value` tied to the physical key when the visible label comes from the slot. A matching keydown plays a ripple. Register the shortcut separately in the owning view.

```vue
<UIKbd value="escape" size="sm" variant="soft">Esc</UIKbd>
<UIKbd value="enter" size="sm" variant="soft" />
```

## Implementation notes

- Named keys such as `arrowleft`, `shift`, `tab` and `backspace` resolve to symbols.
- Use one `size` and `variant` across a shortcut. Available sizes are `sm`, `md` and `lg`.
- Auto-repeat and composing keystrokes do not replay the ripple.
