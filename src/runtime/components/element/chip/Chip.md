# Chip

Attach a small status marker or count to an existing control. Include the status in the accessible name when the marker conveys information.

## Usage

```vue
<UIChip :text="3" size="3xl">
    <UIButton icon="mail" to="/inbox" aria-label="Inbox, 3 unread messages" />
</UIChip>
```

## Animated indicator

Use `animated` for a dot without text. The Liquid contour flows through a 2.8 second cycle. Hover or keyboard focus gradually increases its speed and amplitude. Reduced motion keeps the dot circular. A number or a `#content` slot takes precedence over the animated silhouette.

```vue
<UIChip animated color="success" size="3xl" position="bottom-right" inset>
    <UIButton to="/status" label="Online" variant="outline" />
</UIChip>
```

## Implementation notes

- Bind `v-model:show` to control visibility. The indicator starts visible.
- Choose a corner with `position` and pull the marker inward with `inset`.
- Use `standalone` beside a label when there is no element to anchor to.
