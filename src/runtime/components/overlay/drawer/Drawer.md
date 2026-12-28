# Drawer

Show supporting information at a screen edge. A drag handle sits on the moving edge. Use the footer for a visible completion action when the user needs one.

## Usage

```vue
<UIDrawer title="Deployment log" description="Production / Revision 42">
    <UIButton label="View logs" />
    <template #body>
        <pre>09:41:03  Building
09:41:12  Starting
09:41:19  Ready</pre>
    </template>
</UIDrawer>
```

## Persistent side panel

Bind the open state and provide an explicit way to finish. Keep the footer outside the scrolling body so it stays reachable on short screens.

```vue
<script setup lang="ts">
    const state = ref<{ open?: boolean }>({})
</script>

<template>
    <UIDrawer
        :open="!!state.open"
        title="Checks"
        direction="right"
        :dismissible="false"
        @update:open="state.open = $event || undefined"
    >
        <UIButton label="Review checks" />
        <template #body>All three checks passed.</template>
        <template #footer>
            <UIButton label="Done" @click="state.open = undefined" />
        </template>
    </UIDrawer>
</template>
```

## Implementation notes

- Use `direction` to choose the edge. The handle is built in and the header has no close button.
- The default panel uses `UICard`. `#content` replaces all sections when the child supplies its own layout.
- `@close:prevent` signals a blocked dismissal. The handle gives visual feedback when dismissal is disabled.
