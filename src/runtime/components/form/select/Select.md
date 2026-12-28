# Select

Choose a value from a list. Open the list and type `dashbord` to match Dashboard. Use the arrow keys to move, Enter to select and Escape to close.

The select inherits `iota.theme.defaultVariants.color`, which defaults to `neutral`. Set it on the select to change the field focus and the selected option together.

## Create an option

Creation is off by default. Enable `create` on a flat list of strings. Type `Inastructure` to see both Infrastructure and the option to add your spelling. Empty queries, whitespace and existing names skip creation. New options stay available until the select unmounts. The original array stays unchanged.

Use `@create` to manage the list and selection yourself, including when options have IDs.

```vue
<UISelect v-model="project" :items="names" create />
<UISelect v-model="environment" :items="environments" create @create="addEnvironment" />
```

## Store a key

```vue
<script setup lang="ts">
const project = ref<number>(1)
const projects = [
    { id: 1, label: 'Catalog' },
    { id: 2, label: 'Dashboard' },
]
</script>

<template>
    <UIFieldForm label="Project" name="project">
        <UISelect v-model="project" :items="projects" value-key="id" />
    </UIFieldForm>
</template>
```

## Search and inline editing

Search is on by default. Pass `:search="false"` to hide the search field or an object to configure it. Use `editable` to type directly into the trigger. Combobox mode accepts listed options. Autocomplete mode also accepts free text.

```vue
<UISelect aria-label="Environment" :items="environments" :search="false" />
<UISelect v-model="owners" aria-label="Owners" :items="people" editable multiple />
<UISelect v-model="branch" aria-label="Branch" :items="branches" editable mode="autocomplete" />
```

## Selected rows

Selected options use the active Menu style. Pass `selected-icon` to add an icon on the right.

```vue
<UISelect v-model="project" aria-label="Project" :items="projects" selected-icon="check" />
```

## Custom filtering

Use `filter-fields` for additional keys. For server results, bind `v-model:search-term` and pass `ignore-filter` so your result order stays intact.

```vue
<UISelect
    v-model:search-term="query"
    aria-label="Repository"
    :items="results"
    :loading="pending"
    ignore-filter
    clear
>
    <template #empty>No repositories found</template>
</UISelect>
```


## Prefix and suffix

`prefix` and `suffix` stay visible outside the value. Neither is submitted with the form.

```vue
<UISelect prefix="Project" suffix="EU" :items="projects" aria-label="Select" />
```
