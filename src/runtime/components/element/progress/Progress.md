# Progress

Show how much of a task is complete. Pass the completed amount and the total in the same units. A value of zero represents a known starting point.

## Usage

```vue
<UIProgress label="Deployment" :model-value="3" :max="4" status />
```

## Unknown duration

Omit the value until a total is available. The moving segment indicates work in progress without implying a percentage.

```vue
<UIProgress label="Checking availability" animation="liquid" />
<UIProgress label="Build" :max="['Queued', 'Building', 'Deploying', 'Ready']" :model-value="2" />
```

## Implementation notes

- A list passed to `max` creates named steps. The first step has index zero.
- Set `status` for visible progress. Customize `#status` and `get-value-text` together to keep spoken and visible units consistent.
- Use `orientation="vertical"` in a container with a defined height. `inverted` changes the fill direction.
