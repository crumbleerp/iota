# ToggleGroup

Choose one or more options. The group uses Menu for hover, animated selection and adjacent ranges. Each item accepts Button content, including icons, a tooltip and a disabled state. Give the group a label and each item a unique value.

```vue
<script setup lang="ts">
const period = ref<string | undefined>('week')
const periods = [
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
]
</script>

<template>
    <UIToggleGroup v-model="period" label="Period" :items="periods" attached />
</template>
```

## Attached

Use `attached` to put the controls on one inset surface. The selected background moves between buttons. Add `required` to keep the last selection pressed.

## Multiple selection

Pressing the selected button again clears a single selection. In multiple mode the model holds an array, including an empty array when all choices are off.

```vue
<UIToggleGroup
    type="multiple"
    label="Text styles"
    :default-value="['bold']"
    :items="[
        { value: 'bold', icon: 'bold', 'aria-label': 'Bold' },
        { value: 'italic', icon: 'italic', 'aria-label': 'Italic' },
    ]"
/>
```

## Keyboard and layout

Navigate with Left and Right, or Up and Down for vertical groups. Space and Enter change the selection. Set `:loop="false"` to stop at the ends. Use `:roving-focus="false"` to make each enabled button a tab stop.

```vue
<UIToggleGroup name="period" label="Period" :items="periods" orientation="vertical" variant="outline" active-variant="solid" />
```

Use `label-key` and `value-key` for custom records. The default, leading and trailing slots receive the item, its index and the pressed state.

## Accessories

Set accessories on each Menu item. The selected values stay independent of the labels, icons and keyboard hints.

```vue
<UIToggleGroup
    label="Recipients"
    type="multiple"
    attached
    :items="[
        { value: 'mira', label: 'Mira', avatar: { alt: 'Mira Chen' }, tooltip: 'Mira Chen' },
        { value: 'inbox', label: 'Inbox', icon: 'mail', badge: 3, chip: true, kbds: ['meta', 'i'] },
    ]"
/>
```
