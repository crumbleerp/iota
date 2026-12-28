# ImageEditor

Edit a File, Blob or image URL locally. For cross-origin URLs the image server must allow canvas access through CORS. Choosing Done emits a new File and leaves the source untouched.

```vue
<script setup lang="ts">
const source = ref<File>()
const result = ref<File>()
</script>

<template>
    <UIUpload v-model="source" accept="image/*" />
    <UIImageEditor v-if="source" :src="source" name="cover" :output="{ max: 1600 }" @submit="result = $event" />
</template>
```

## Fullscreen

Mount the editor with a source to open it immediately or control visibility with v-model:open. Done emits a File and closes the editor. Escape and Close discard changes. Reopening starts a fresh edit.

```vue
<script setup lang="ts">
const open = ref(false)
const photo = ref<File>()
</script>

<template>
    <UIButton label="Edit image" :disabled="!photo" @click="open = true" />
    <UIImageEditor v-if="photo" v-model:open="open" :src="photo" @submit="photo = $event" />
</template>
```

## Frame

Drag to reposition the image. Pinch or use the wheel to zoom. Focus the preview and use the arrow keys to pan, Shift for larger steps, and + or − to zoom. Each gesture creates one undo step. Changing the source resets history.

Use a fixed output for an exact pixel size. A round guide previews a circular avatar while the exported image stays square.

```vue
<UIImageEditor :src="photo" round :output="{ width: 512, height: 512 }" :tools="['crop', 'rotate']" name="avatar" @submit="saveAvatar" />
```

## Color and export

Scroll the strip with a wheel, trackpad or swipe to explore 17 filters and Original. Hover a filter to preview it on the photo at the current strength. Move away to restore the selection, or click or tap to apply it. Only applied edits enter the undo history. The filter strength slider blends the preset into the adjusted image. Filters use Canvas 2D filter support in the browser.

```vue
<UIImageEditor :src="photo" :tools="['adjust', 'filters']" format="image/jpeg" :quality="0.85" :loading="saving" @submit="save" @error="report" />
```

The default output is WebP at quality 0.92 with a maximum long edge of 2048 pixels. A maximum never enlarges the crop. PNG ignores quality. Use submit() and reset() on the component ref to export or restore the initial settings.
