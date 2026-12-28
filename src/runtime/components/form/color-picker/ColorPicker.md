# ColorPicker

Choose a color on a plane and a vertical rail. The model is a string. Set the format on the component to choose its output and color controls.

## Usage

```vue
<script setup lang="ts">
    const color = ref<string>('oklch(70.2% 0.183 293.541)')
</script>

<template>
    <UIFieldForm label="Accent">
        <UIColorPicker v-model="color" label="Accent" format="oklch" />
    </UIFieldForm>
    <output>{{ color }}</output>
</template>
```

## Wide gamut

Use `default-value` to supply an initial color without maintaining a model. The gamut boundary on Lab and OKLCH planes can use sRGB or Display P3.

```vue
<UIColorPicker
    label="Cover color"
    format="oklch"
    gamut="display-p3"
    default-value="color(display-p3 1 0.3 0.1)"
/>
```

## Implementation notes

- `format` accepts `hex`, `rgb`, `hsl`, `lab`, `cmyk` and `oklch`. The default is `hex`. Lab puts lightness on the rail.
- Use the arrow keys to adjust a focused control. Hold Shift for larger steps. Home and End jump to the limits.
- `throttle` limits model updates during a drag in milliseconds. The default is 50. Releasing the pointer publishes the final choice.
