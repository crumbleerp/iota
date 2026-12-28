# Time

Edit a time with the keyboard. Select a segment and type its value, or use the up and down arrows. Left and right move between segments.

## Release time

Use a shallow ref for values from `@internationalized/date`. The browser locale sets the default hour cycle after hydration. Set `locale` or pass a numeric `hour-cycle` to override it.

```vue
<script setup lang="ts">
import { Time } from '@internationalized/date'

const release = shallowRef(new Time(14, 30))
</script>

<template>
    <UIFieldForm name="release" label="Release time" help="Local time" required>
        <UITime v-model="release" icon="clock" :hour-cycle="24" />
    </UIFieldForm>
</template>
```

## Time range

Use `range` to edit two times in one field. Each end keeps its own keyboard segments.

```vue
<script setup lang="ts">
import { Time } from '@internationalized/date'

const hours = shallowRef({ start: new Time(9), end: new Time(18) })
</script>

<template>
    <UITime v-model="hours" range separator-icon="arrow-right" aria-label="Office hours" />
</template>
```

## Precision and steps

Set `granularity="second"` to show seconds. For quarter-hour booking slots, use a minute step and enable snapping.

```vue
<UITime v-model="release" :step="{ minute: 15 }" step-snapping aria-label="Booking time" />
```

Use `min-value` and `max-value` for scheduling constraints. In range mode, `is-time-unavailable` can also mark unavailable times. Pass validation feedback to `UIFieldForm`.

## Prefix and suffix

`prefix` and `suffix` stay visible outside the value. Neither is submitted with the form.

```vue
<UITime prefix="At" suffix="UTC" aria-label="Time" />
```
