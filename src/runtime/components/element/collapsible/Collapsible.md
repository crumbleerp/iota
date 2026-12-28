# Collapsible

Reveal related content without leaving the current view. Supply a single button as the trigger. The component connects it to the panel with `aria-controls` and updates `aria-expanded`.

## Usage

```vue
<UICollapsible>
    <template #default="{ open }">
        <UIButton :label="open ? 'Hide details' : 'Show details'" variant="outline" />
    </template>
    <template #content>
        <UITitle title="Catalog" description="Production / Revision 42" class="pt-3" />
    </template>
</UICollapsible>
```

## Keep a draft between visits

Bind `v-model:open` when another part of the page needs to read or change the panel state. Keep the content mounted if closing would otherwise discard local edits.

```vue
<script setup lang="ts">
    const state = ref<{ open: boolean }>({ open: true })
</script>

<template>
    <UICollapsible v-model:open="state.open" :unmount-on-hide="false">
        <UIButton label="Revision notes" />
        <template #content>
            <UIFieldForm label="Draft" class="pt-3">
                <UITextarea :rows="3" />
            </UIFieldForm>
        </template>
    </UICollapsible>
</template>
```

## Implementation notes

- Use `default-open` once for an initially expanded, uncontrolled panel. `disabled` prevents trigger activation.
- With an external trigger, provide a unique `content-id` and bind the matching `aria-controls` and `aria-expanded` on that trigger.
- Apply padding to `theme.content` so `theme.panel` can collapse to zero. Closed content is inert, including during the exit transition.
