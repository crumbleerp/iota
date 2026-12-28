# Markdown

Pass a Markdown string to `value`. The component renders headings, lists, links, quotations, tables, images and code using the current theme.

## Usage

```vue
<script setup lang="ts">
    const markdown = ref<string>('# Catalog\n\nRevision **42** is ready.')
</script>

<template>
    <UIMarkdown :value="markdown" />
</template>
```

## Render a guide

```vue
<script setup lang="ts">
    import guide from './Markdown.md?raw'
</script>

<template>
    <UIMarkdown :value="guide" :theme="{ mark: 'text-muted' }" />
</template>
```

## Code

Add the language after the opening fence. Unknown languages render as plain text.

```ts
const revision: number = 42
```

## Implementation notes

- Hover over a quote to play its punctuation once. Nested quotes animate independently. Reduced motion keeps the marks still.
- Raw HTML is displayed as text. Vue examples never run.
- Supported grammars include Vue, HTML, TypeScript, JavaScript, CSS, JSON and Bash.
- Links support HTTP, HTTPS, relative URLs and email addresses.
