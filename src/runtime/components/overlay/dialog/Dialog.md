# Dialog

Open a focused panel for one task or decision. Put the trigger in the default slot and keep the title short. The built-in card separates the scrolling body from the header and footer.

## Usage

```vue
<UIDialog title="Deployment details" description="Catalog / Revision 42">
    <UIButton label="View deployment" />
    <template #body>All checks passed in Frankfurt.</template>
    <template #footer="{ close }">
        <UIButton label="Done" @click="close" />
    </template>
</UIDialog>
```

## Require acknowledgement

Disable outside dismissal when the user must explicitly acknowledge a message. Keep a keyboard-accessible way to close the panel in view.

```vue
<UIDialog title="Preview expired" :dismissible="false" :close="false">
    <UIButton label="Review status" />
    <template #body>Create a new preview before sharing this revision.</template>
    <template #footer="{ close }">
        <UIButton label="Understood" @click="close" />
    </template>
</UIDialog>
```

## Implementation notes

- Bind `v-model:open` when the parent controls visibility. `@close:prevent` reports a blocked dismissal.
- Use `#actions` next to the close button or `#close` to supply your own trigger. `close-icon` changes only the glyph.
- `#content` replaces the complete layout. Supply a title and accessible closing action when taking over the panel.
