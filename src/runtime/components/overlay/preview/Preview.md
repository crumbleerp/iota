# Preview

Open an image in a fullscreen dialog without leaving the page.

## Usage

Provide an accessible description and an optional smaller thumbnail. The close button and Escape return focus to the trigger.

```vue
<UIPreview src="/mountains.jpg" thumbnail="/mountains-small.jpg" alt="Morning in the Alps" />
```

## Text trigger

Use the default slot for non-interactive content inside the trigger button. Bind `v-model:open` to control visibility.

```vue
<UIPreview src="/chart.svg" alt="Quarterly sales">View chart</UIPreview>
```
