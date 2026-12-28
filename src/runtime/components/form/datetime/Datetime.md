# Datetime

Edit a date and time as one local `CalendarDateTime`. The value carries no time zone or UTC offset. The browser locale controls the display after hydration.

## Controlled field

```vue
<script setup lang="ts">
import { CalendarDateTime } from '@internationalized/date'

const release = shallowRef<CalendarDateTime | undefined>(
    new CalendarDateTime(2026, 12, 14, 14, 30),
)
</script>

<template>
    <UIFieldForm name="release" label="Release" help="Local time" required>
        <UIDatetime
            v-model="release"
            label="Release"
            icon="calendar"
            :time="{ icon: 'clock' }"
            :hour-cycle="24"
            required
        />
    </UIFieldForm>
</template>
```

Enter the date or time first. Incomplete entries keep the other half visible and the model stays undefined until both are complete. Use `default-value` for an uncontrolled field.

## Calendar

The picker slot gives the calendar access to just the date. Changing the day preserves the time.

```vue
<UIDatetime v-model="release" label="Release">
    <template #picker="{ value, select }">
        <UIPopover arrow>
            <UIButton icon="calendar" variant="ghost" size="xs" aria-label="Choose date" />
            <template #content="{ close }">
                <UICalendar
                    class="p-3"
                    :model-value="value"
                    @update:model-value="day => { if (day) { select(day); close() } }"
                />
            </template>
        </UIPopover>
    </template>
</UIDatetime>
```

## Scheduling

Use `date` and `time` for independent editor constraints. Pass `granularity="second"` for seconds or set a minute step. Use two labelled fields when a window crosses midnight.

```vue
<UIDatetime v-model="start" label="Start" orientation="vertical" />
<UIDatetime v-model="end" label="End" :step="{ minute: 15 }" step-snapping />
```

## Prefix and suffix

`prefix` and `suffix` stay visible outside the value. Neither is submitted with the form.

```vue
<UIDatetime prefix="From" suffix="UTC" aria-label="Datetime" />
```
