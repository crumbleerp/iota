# Ripple

Add press feedback to a custom interactive surface. Position the parent with `relative` and match the ripple color to the surface. `UIButton` already handles this internally.

## Usage

```vue
<script setup lang="ts">
    const wave = useTemplateRef<{ play: (event?: MouseEvent) => void }>('wave')
    const state = ref<{ count: number }>({ count: 0 })

    function increment(event: MouseEvent) {
        wave.value?.play(event)
        state.value.count++
    }
</script>

<template>
    <button type="button" class="relative cursor-pointer rounded-lg bg-inverted p-3 text-inverted hover:opacity-90 active:opacity-80" @click="increment">
        <UIRipple ref="wave" color="neutral" />
        <span class="relative">Count {{ state.count }}</span>
    </button>
</template>
```

## Continuous feedback

Use `loop` for a persistent effect behind a visible loading label. Use `UISkeletonGroup` when a single wave should cross separate placeholders.

```vue
<div role="status" class="relative rounded-lg bg-inverted p-4 text-inverted">
    <UIRipple loop color="neutral" />
    <span class="relative">Preparing preview</span>
</div>
```

## Implementation notes

- `play(event)` starts at the pointer. Keyboard activation and `play()` without an event start at the center.
- Repeated presses create independent waves. The ripple has no tab stop and does not intercept pointer input.
- Use `theme.layer` for clipping and `theme.ripple` for the wave itself.
