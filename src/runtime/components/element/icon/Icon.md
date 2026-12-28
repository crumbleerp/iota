# Icon

Use a short name for the local Vadivam catalog. A scoped name such as `lucide:globe` requests another pack. Add `label` when the glyph carries meaning on its own.

## Usage

```vue
<UIIcon name="gauge" state="high" label="High load" :size="24" />
<UIIcon name="folder" state="open" :speed="2" label="Open folder" />
```

## Play an action

Adding a click handler outside `UIButton` creates a native button. It plays the current pose and a ripple on activation. Use an action label such as `Clear project`.

```vue
<script setup lang="ts">
    const query = ref<string | undefined>('catalog')
</script>

<template>
    <UIFieldForm label="Project">
        <UIField v-model="query">
            <template #trailing>
                <UIIcon v-if="query" name="x" label="Clear project" @click="query = undefined" />
            </template>
        </UIField>
    </UIFieldForm>
</template>
```

## Implementation notes

- `state` selects a named pose and overrides `active` on binary icons. Available poses depend on the icon.
- Use `play()` on a template ref for one action. `loop` repeats a supported action. `delay` is measured in milliseconds between loops or before a state change.
- Inside `UIButton`, attach the handler to the button. The nested icon stays part of that action.
