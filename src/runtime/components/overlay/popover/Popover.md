# Popover

Anchor short details or a contextual action to a focusable trigger. Use `text` for a plain message. Choose `#content` for a structured panel.

## Usage

```vue
<UIPopover text="Revision 42 is serving all production traffic." location="bottom start" arrow>
    <UIButton label="Revision details" />
</UIPopover>
```

## Close from the panel

The content slot receives a close function. Keep interactive content reachable from the keyboard and give the panel its own padding.

```vue
<UIPopover location="right top">
    <UIButton label="Check deployment" />
    <template #content="{ close }">
        <div class="grid gap-3 p-4">
            <UITitle size="sm" title="Production" description="All checks passed." />
            <UIButton label="Done" size="sm" @click="close" />
        </div>
    </template>
</UIPopover>
```

## Implementation notes

- The first word of `location` selects the side. The second aligns the edges. `top start` follows the reading direction. `center` suppresses the arrow.
- Use `v-model:open` for controlled visibility. `mode="hover"` supports `open-delay` and `close-delay` in milliseconds.
- Use `reference` for an external anchor. Keep it available until `@after:leave` so the exit has a stable target.
- Adjacent panels of the same kind share a moving surface during quick switches.

## Default

```vue
<UIPopover location="bottom">
    <UIButton label="Revision details" />
    <template #content="{ close }">
        <div class="grid gap-3 p-4">
            <strong class="font-medium">Production / Revision 42</strong>
            <p class="text-sm">All checks passed.</p>
            <UIButton label="Done" size="sm" @click="close" />
        </div>
    </template>
</UIPopover>
```

## Location

```vue
<UIPopover location="top start">
    <UIButton label="Revision details" />
    <template #content="{ close }">
        <div class="grid gap-3 p-4">
            <strong class="font-medium">Production / Revision 42</strong>
            <p class="text-sm">All checks passed.</p>
            <UIButton label="Done" size="sm" @click="close" />
        </div>
    </template>
</UIPopover>
```
