# RadioGroup

Choose one option from a list. Use a legend to describe the choice. Tab reaches the selected radio and arrow keys change it.

```vue
<UIRadioGroup v-model="region" legend="Region" :items="['London', 'Frankfurt']" />
```

## Object values

Use stable, unique keys. The model keeps the type of the selected value. Set `disabled` on any unavailable option.

```vue
<UIRadioGroup
    v-model="environment"
    legend="Environment"
    variant="card"
    indicator="end"
    label-key="title"
    value-key="id"
    :items="[{ id: 0, title: 'Preview' }, { id: 1, title: 'Production', disabled: true }]"
/>
```

## Form

With a name, selection updates the form object. An explicit radio group model takes precedence.

```vue
<UIForm v-model="settings">
    <UIRadioGroup name="delivery" legend="Delivery" orientation="horizontal" variant="table" :items="['Email', 'Push']" />
</UIForm>
```

## Slots

The label and description slots receive the original item, index and checked state.

```vue
<UIRadioGroup v-model="region" :items="['London', 'Frankfurt']">
    <template #label="{ item, checked }">{{ item }} {{ checked ? '· Current' : '' }}</template>
</UIRadioGroup>
```
