# Transition

Use `blur` for a label or a content swap. Use `bubble` for a surface that opens from a small circle and makes room for itself in a column. Both presets respect reduced motion.

## Single element

Toggle the child with `v-if`. Keep the transition mounted until the child finishes leaving. Set `appear` to animate the first render.

```vue
<UITransition variant="bubble" appear>
    <UICard v-if="visible" title="Production" description="Revision 42" />
</UITransition>
```

## Content swap

Change the key to replace content. The default variant is `blur`. Use `mode="out-in"` to finish the exit before the next label enters.

```vue
<UITransition mode="out-in">
    <span :key="status">{{ status }}</span>
</UITransition>
```

## Lists

Add `group` for either variant. Give each item a stable key so Vue can track it across insertions, removals and reordering. Set `tag` to create a list container or omit it to use the parent layout.

```vue
<UITransition group variant="bubble" tag="div" class="flex flex-col gap-2">
    <UICard v-for="item in items" :key="item.id" :title="item.name" />
</UITransition>

<UITransition group variant="blur" tag="ul" class="relative grid gap-2">
    <li v-for="item in items" :key="item.id">{{ item.name }}</li>
</UITransition>
```

## Dismiss from the pointer

By default a bubble closes toward its centre. Pass viewport coordinates as `origin` to close toward a click. A callback can resolve the point at the start of the exit.

```vue
<script setup lang="ts">
const visible = ref(true)
const origin = ref<{ x: number, y: number }>()

function close(event: MouseEvent) {
    origin.value = event.detail ? { x: event.clientX, y: event.clientY } : undefined
    visible.value = false
}
</script>

<template>
    <UITransition variant="bubble" :origin="origin">
        <UICard v-if="visible" title="Production">
            <UIButton label="Dismiss" @click="close" />
        </UICard>
    </UITransition>
</template>
```
