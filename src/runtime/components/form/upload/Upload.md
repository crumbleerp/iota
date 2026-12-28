# Upload

Choose files locally. Selecting a file does not send it anywhere. Pass the selection to your own submit handler.

```vue
<script setup lang="ts">
const cover = ref<File>()
const documents = ref<File[]>([])
</script>

<template>
    <UIUpload v-model="cover" accept="image/*" label="Choose cover" />
    <UIUpload v-model="documents" multiple layout="list" accept=".pdf,.txt" label="Add documents" />
</template>
```

## Forms

A named picker writes to the form model. Removing the last file clears a single value to `undefined` or a multiple value to an empty array.

```vue
<script setup lang="ts">
const state = ref<{ attachment?: File }>({})
</script>

<template>
    <UIForm v-model="state">
        <UIFieldForm name="attachment" label="Attachment">
            <UIUpload name="attachment" />
        </UIFieldForm>
    </UIForm>
</template>
```

## Selection and previews

Set `dropzone` to false to disable dropping. Set `interactive` to false to provide a dedicated browse action. The `reject` event receives files excluded by `accept`. Validate files again on your server.

```vue
<UIUpload multiple layout="list" position="inside" :interactive="false" label="Drop files here">
    <template #actions="{ open }">
        <UIButton label="Browse" @click="open" />
    </template>
    <template #files-bottom="{ removeFile }">
        <UIButton label="Clear all" variant="ghost" @click="removeFile()" />
    </template>
</UIUpload>
```

Use `file-leading`, `file-name`, `file-size` and `file-trailing` to customize an entry. Existing files can supply a name, byte size and optional avatar. Only local files are included in the native file input.

## Editing images

The pencil opens ImageEditor for a local image. Done replaces that file in the model and native input. Cancel keeps the original. Set `fileEdit` to false to hide the pencil.

```vue
<UIUpload v-model="cover" accept="image/*" label="Choose an image" />
```

JPEG and WebP retain their format. Other images, including SVG, export as PNG. The result must match `accept` or Upload emits `reject` and keeps the original.
