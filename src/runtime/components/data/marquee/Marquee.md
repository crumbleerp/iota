# Marquee

Repeat a short sequence of labels or illustrations across a strip. Keep navigation outside the strip so each action has a single tab stop.

## Usage

```vue
<UIMarquee pause-on-hover>
    <span>Frankfurt</span>
    <span>Amsterdam</span>
    <span>Paris</span>
</UIMarquee>
```

## Vertical strip

Give the strip a bounded height. Set `reverse` to change the direction and `:overlay="false"` to keep the edges sharp.

```vue
<UIMarquee orientation="vertical" class="h-36" reverse :overlay="false">
    <span>Build complete</span>
    <span>Tests passed</span>
    <span>Revision ready</span>
</UIMarquee>
```

## Implementation notes

- Set `paused` from an external control for a persistent pause. Text becomes selectable on pause.
- `repeat` defaults to four copies. Only the first copy is exposed to assistive technology. Avoid IDs inside repeated content.
- Use `theme.root` for the viewport and `theme.content` for spacing inside each copy.
