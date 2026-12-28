# Slider

Drag the thumb or click the track to set a number. Use `default-value` for an initial position or bind a number with `v-model`.

```vue
<script setup lang="ts">
const volume = ref(60)
const interval = ref([20, 80])
</script>

<template>
    <UISlider v-model="volume" aria-label="Volume" tooltip />
    <UISlider v-model="interval" aria-label="Price range" :step="5" :min-steps-between-thumbs="2" tooltip />
</template>
```

## Direction and bounds

Set a height for vertical sliders. Use `inverted` to reverse the scale.

```vue
<div class="h-64">
    <UISlider orientation="vertical" :min="-20" :max="20" :default-value="5" aria-label="Gain" tooltip />
</div>
```

## Form

Inside UIForm the name binds the value to the form model. An explicit v-model takes precedence.

```vue
<UIForm v-model="settings">
    <UIFieldForm name="volume" label="Volume">
        <UISlider name="volume" aria-label="Volume" tooltip />
    </UIFieldForm>
</UIForm>
```

## Keyboard

Tab moves between thumbs. Arrow keys move one step. Home and End move to the limits. Give each slider an accessible label.
