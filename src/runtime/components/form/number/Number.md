# Number

Use `UINumber` for quantities, prices and percentages. The editor formats the displayed text and keeps the model numeric. Clearing a committed value writes `undefined`.

## Quantity

```vue
<script setup lang="ts">
const seats = ref<number>(4)
</script>

<template>
    <UINumber v-model="seats" aria-label="Seats" :min="0" :max="20" :step="2" />
</template>
```

Use the arrow keys to step. Both buttons are hidden by default. Enable each action independently with `increment` or `decrement`. Each accepts Button props or a matching slot once enabled.

## Button placement

The default horizontal layout places the buttons on opposite sides. Vertical stacks them at the end of the field.

```vue
<UINumber increment decrement aria-label="Seats" />
<UINumber increment decrement orientation="vertical" aria-label="Seats" />
<UINumber increment aria-label="Seats" />
```

## Form and currency

```vue
<UIForm v-model="order">
    <UIFieldForm name="price" label="Unit price">
        <UINumber name="price" :min="0" :step="0.01" locale="en-US"
            :format-options="{ style: 'currency', currency: 'USD' }" />
    </UIFieldForm>
</UIForm>
```

The browser locale is used by default. Pass `allow-invalid` to let the form report an out-of-range value. Use `starting-value` to choose the first value when stepping from an empty field.

## Prefix and suffix

`prefix` and `suffix` stay visible outside the value. Neither is submitted with the form.

```vue
<UINumber prefix="$" suffix="USD" aria-label="Number" />
```

The editor enforces `min` and `max` as you type or paste. With a minimum of 10, typing 1 selects the completed zero so the next digit can replace it. Use `allow-invalid` only when the form should handle out-of-range values.
