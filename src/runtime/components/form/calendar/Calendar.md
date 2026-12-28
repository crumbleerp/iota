# Calendar

Select days, months or years. The heading opens a broader view. Use the arrow keys to move through the grid and Enter or Space to select a date.

By default the browser language determines the locale after hydration. Pass `locale` to override it. Server rendering uses the app locale.

## Locale

Change `locale` to update the month, weekday labels and the first day of the week while keeping the selected date. US English starts on Sunday. Russian and French start on Monday. Set `week-starts-on` to override the locale.

```vue
<UICalendar v-model="release" locale="ru-RU" />
```

## Single date

```vue
<script setup lang="ts">
import { CalendarDate } from '@internationalized/date'

const release = shallowRef(new CalendarDate(2026, 12, 14))
</script>

<template>
    <UICalendar v-model="release" :week-starts-on="1" week-numbers />
</template>
```

Use `default-value` for an initial selection without a model. Use `v-model:placeholder` to control the visible page independently of the selection.

## Range and multiple selection

Use `range` for two endpoints or `multiple` for independent dates.

```vue
<script setup lang="ts">
import { CalendarDate } from '@internationalized/date'

const start = new CalendarDate(2026, 12, 14)
const period = shallowRef({ start, end: start.add({ days: 4 }) })
const days = shallowRef([start, start.add({ days: 2 })])
</script>

<template>
    <UICalendar v-model="period" range :number-of-months="2" />
    <UICalendar v-model="days" multiple />
</template>
```

## Precision and availability

Set `type` to `month` or `year` to choose larger units. Restrict dates with `min-value`, `max-value`, `is-date-disabled` or `is-date-unavailable`.

```vue
<UICalendar type="month" range />
<UICalendar type="year" :years-per-page="20" />
<UICalendar :is-date-unavailable="day => day.day === 15" />
```

## Events

Customize the day content without replacing the keyboard control.

```vue
<UICalendar>
    <template #day="{ day }">
        <UIChip v-if="day.day === 14" color="success" size="xs">{{ day.day }}</UIChip>
        <span v-else>{{ day.day }}</span>
    </template>
</UICalendar>
```

See Date / Date Picker and Date / Date Range Picker for editable fields with a calendar popover.
