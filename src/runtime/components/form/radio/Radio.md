# Radio

Select a single value. The default value of an individual radio is `true`. Clicking a selected option leaves it selected.

## Shared model

Give related inputs the same name and model. Arrow keys move between enabled choices. Use RadioGroup for a data-driven list.

```vue
<UIRadio v-model="region" name="region" label="London" value="lon" />
<UIRadio v-model="region" name="region" label="Frankfurt" value="fra" />
```

## Card

Use `indicator="end"` to put the mark after the text. A hidden mark leaves the selection visible on the card.

```vue
<UIRadio v-model="access" value="team" label="Team" description="All members" variant="card" indicator="end" icon="folder" />
```
