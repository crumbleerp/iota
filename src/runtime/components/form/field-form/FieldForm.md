# FieldForm

Connect a visible label, guidance and validation messages to a form control. Set `name` to the matching key in the `NuxtForm` state and validation errors.

## Usage

```vue
<UIFieldForm label="Notes" name="notes" hint="Optional" help="You can edit this later.">
    <UITextarea :rows="3" />
</UIFieldForm>
```

## Validate on blur

Return an array of field errors. Keep `required` on the wrapper for the visible marker and on the input for native semantics.

```vue
<script setup lang="ts">
    const form = ref<{ project?: string }>({})

    function validate() {
        if (!form.value.project?.trim()) return [{ name: 'project', message: 'Enter a project name.' }]
        return []
    }
</script>

<template>
    <NuxtForm :state="form" :validate="validate" :validate-on="['blur']" novalidate>
        <UIFieldForm label="Project name" name="project" required>
            <UIField v-model="form.project" required />
        </UIFieldForm>
    </NuxtForm>
</template>
```

## Implementation notes

- `hint` sits next to the label. `description` adds context above the editor. `help` appears below it.
- An error message replaces the help text. Pass `error` directly for a message outside a form.
- The `#label`, `#description`, `#hint`, `#help` and `#error` slots allow richer content.
