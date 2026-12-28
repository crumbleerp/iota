# Textarea

Edit multiline text with a visible label. Use `rows` to reserve the starting height and `autoresize` to grow as the user types.

## Usage

```vue
<script setup lang="ts">
    const notes = ref<string>()
</script>

<template>
    <UIFieldForm label="Revision notes" hint="Optional" name="notes">
        <UITextarea v-model="notes" autoresize :rows="2" :maxrows="6" />
    </UIFieldForm>
</template>
```

## Manual resize

Omit `autoresize` to leave resizing to the user. In supported browsers a small chevron marks the native resize area.

```vue
<UIFieldForm label="Release summary" help="Explain what changed for users.">
    <UITextarea :rows="4" :maxlength="500" />
</UIFieldForm>
```

## Implementation notes

- Set `maxrows` with `autoresize` to limit growth on long drafts.
- The `icon`, `leading-icon` and `trailing-icon` props follow the same conventions as `UIField`. Custom slots take ownership of their side.
- Access `textareaRef` for native focus and selection. Call `autoResize()` on the component ref to remeasure after a layout change.

## Accessories via props

```vue
<UITextarea :avatar="[{ alt: 'Mira Chen' }, { alt: 'Alex Kim' }]" :kbds="['meta', 'Enter']"
    :trailing-icon="{ name: 'bell', tooltip: 'Notify team' }" />
```

## Prefix and suffix

`prefix` and `suffix` stay visible outside the value. Neither is submitted with the form.

```vue
<UITextarea prefix="Note" suffix="EN" aria-label="Textarea" />
```
