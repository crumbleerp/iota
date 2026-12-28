# FieldGroup

Join controls that act on the same value or share a task. `label` names the group for assistive technology. Each control still needs its own accessible name.

## Usage

```vue
<UIFieldGroup label="Revisions" size="sm">
    <UIButton label="Previous" leading-icon="arrow-left" variant="outline" to="/revisions/41" />
    <UIButton label="Next" trailing-icon="arrow-right" variant="outline" to="/revisions/43" />
</UIFieldGroup>
```

## Search with a submit action

Keep the controls as direct children for joined corners. Put a shared field label outside the group.

```vue
<form action="/projects" method="get">
    <UIFieldForm label="Project name">
        <UIFieldGroup label="Project search">
            <UIField type="search" name="query" />
            <UIButton type="submit" label="Search" />
        </UIFieldGroup>
    </UIFieldForm>
</form>
```

## Nested groups

The inner row inherits its size from the outer group. Each group has its own orientation and accessible name.

```vue
<UIFieldGroup label="Revision details" orientation="vertical" size="sm">
    <UIField v-model="project" aria-label="Project" placeholder="Project" />
    <UIFieldGroup label="Revision range" orientation="horizontal">
        <UIField v-model="base" aria-label="Base revision" placeholder="Base revision" />
        <UIField v-model="head" aria-label="Head revision" placeholder="Head revision" />
    </UIFieldGroup>
    <UITextarea v-model="notes" aria-label="Description" placeholder="Describe your changes" autoresize />
</UIFieldGroup>
```

## Implementation notes

- The default orientation is horizontal. Use `orientation="vertical"` for stacked controls.
- Set `size` once on the group. A child can override its inherited size.
- Source order determines keyboard order. Keep it aligned with the visual arrangement.
