# Button

Use a verb for an action and a destination for a link. A button defaults to a neutral solid surface and native `type="button"` behavior.

## Usage

```vue
<UIButton to="/projects" label="Projects" icon="folder" variant="ghost" />
<UIButton type="submit" label="Save changes" color="neutral" />
```

## Color transitions

Change `color` directly or bind `active` to switch to the pressed color and variant. The fill expands from the press with Settle. Clearing a filled state contracts it toward the press. Keyboard and programmatic changes start in the center. Text and outline colors interpolate linearly over 170 ms. Reduced motion applies the new colors immediately.

```vue
<script setup lang="ts">
const saved = ref(false)
</script>

<template>
    <UIButton
        label="Bookmark"
        icon="bookmark"
        variant="ghost"
        active-color="success"
        active-variant="soft"
        :active="saved"
        :aria-pressed="saved"
        @click="saved = !saved"
    />
</template>
```

## Async action

Return the request promise from the click handler. With `loading="auto"` the button blocks repeat clicks until the promise settles. Handle failures in the action and show the result to the user.

```vue
<script setup lang="ts">
    const props = defineProps<{ refresh: () => Promise<void> }>()
</script>

<template>
    <UIButton loading="auto" icon="refresh" label="Refresh" @click="props.refresh" />
</template>
```

## Implementation notes

- Use `:loading="true"` when a parent owns the request. Choose `loading-icon` to replace the spinner.
- `icon` accepts a name, an icon object or an array. Set `slot` to `trailing` for icons after the label. Give icon-only actions an `aria-label`.
- Choose `solid`, `outline`, `soft`, `subtle`, `ghost` or `link`. For navigation, set `active-color` and `active-variant` to distinguish the current route.
- Use `#leading` and `#trailing` for custom content. Each accepted press plays the visible motion icons and starts its own ripple.

## Checkbox

Use checkbox for an independent selection within the button surface. The checkbox and the main action have separate keyboard focus. Give the button a visible label or an accessible name.

```vue
<UIButton v-model:checked="selected" checkbox label="Project files" icon="folder" @click="openProject" />
```

## Accessories via props

```vue
<UIButton label="Inbox" icon="bell" :chip="{ color: 'error' }" :kbds="['meta', 'i']" tooltip="All messages" />
```
