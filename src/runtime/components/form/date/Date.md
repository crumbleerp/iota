# Date

Edit a localized date with the keyboard. Select a segment, enter digits or use the up and down arrows. Use left and right to move between segments.

By default the browser language determines the locale after hydration. Pass `locale` to override it. Server rendering uses the app locale.

## Single date

Use a shallow ref to preserve the calendar value. For an uncontrolled field, pass `default-value`.

```vue
<script setup lang="ts">
import { CalendarDate } from '@internationalized/date'

const release = shallowRef(new CalendarDate(2026, 12, 14))
</script>

<template>
    <UIFieldForm label="Release" name="release" required>
        <UIDate v-model="release" icon="calendar" />
    </UIFieldForm>
</template>
```

## Display format

Change `locale` to switch the segment order and separators while keeping the same calendar value. For December 14, 2026, `ru-RU` shows 14.12.2026, `en-US` shows 12/14/2026 and `sv-SE` shows 2026-12-14.

```vue
<UIDate v-model="release" :locale="locale" aria-label="Release date" />
```

## Range

```vue
<script setup lang="ts">
import { CalendarDate } from '@internationalized/date'

const window = shallowRef({
    start: new CalendarDate(2026, 12, 14),
    end: new CalendarDate(2026, 12, 18),
})
</script>

<template>
    <UIDate v-model="window" range separator-icon="arrow-right" aria-label="Release window" />
</template>
```

## Availability

Use `min-value` and `max-value` for inclusive limits. Return true from `is-date-unavailable` to exclude individual dates. Supply a visible label with FieldForm or an accessible name with `aria-label`.

## Calendar

Share one shallow ref between `UIDate` and `UICalendar`. Set `range` on both to edit an interval. The picker stories place the calendar in a trailing popover.

```vue
<UIDate v-model="release" aria-label="Release date">
    <template #trailing>
        <UIPopover arrow>
            <UIButton icon="calendar" variant="ghost" size="xs" aria-label="Open calendar" />
            <template #content="{ close }">
                <UICalendar v-model="release" class="p-3" @update:model-value="close()" />
            </template>
        </UIPopover>
    </template>
</UIDate>
```

## Prefix and suffix

`prefix` and `suffix` stay visible outside the value. Neither is submitted with the form.

```vue
<UIDate prefix="From" suffix="UTC" aria-label="Date" />
```
