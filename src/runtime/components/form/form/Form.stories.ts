import { h, ref } from 'vue'
import UICheckbox from '../checkbox/Checkbox.vue'
import UIDate from '../date/Date.vue'
import UIField from '../field/Field.vue'
import UIFieldForm from '../field-form/FieldForm.vue'
import UIPincode from '../pincode/Pincode.vue'
import UISelect from '../select/Select.vue'
import UISwitch from '../switch/Switch.vue'
import UITextarea from '../textarea/Textarea.vue'
import UITime from '../time/Time.vue'
import UIForm from './Form.vue'
import type { ModelModifiers } from '@nuxt/ui'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

/** Bind named controls to one form model. */
export default { title: 'Form/Form', component: UIForm } satisfies Meta

/** Render the same controls with flat or nested field names. */
function renderForm(fields: { name: string, region: string }) {
    const project = ref<Record<string, unknown>>({})
    return () => h(UIForm, {
        class: 'grid w-80 max-w-full grid-cols-1 gap-4',
        modelValue: project.value,
        'onUpdate:modelValue': value => { project.value = value },
    }, () => [
        h(UIFieldForm, { label: 'Project name', name: fields.name }, () => h(UIField<UI.Icon.Name, string, ModelModifiers>, { name: fields.name, icon: 'folder', placeholder: 'Catalog' })),
        h(UIFieldForm, { label: 'Region', name: fields.region }, () => h(UISelect<string[]>, { name: fields.region, items: ['Frankfurt', 'Paris', 'London'], placeholder: 'Choose a region' })),
        h('output', { class: 'min-w-0 font-mono text-sm wrap-anywhere whitespace-pre-wrap' }, JSON.stringify(project.value, null, 2)),
    ])
}

/** Edit the project name and region on the same object. */
export const Default: StoryObj = {
    render: () => renderForm({ name: 'name', region: 'region' }),
}

/** Use dotted names to keep both values inside the project object. */
export const Nested: StoryObj = {
    render: () => renderForm({ name: 'project.name', region: 'project.region' }),
}

/** Edit different control types through one named form model. */
export const Controls: StoryObj = {
    render: () => {
        const model = ref<Record<string, unknown>>({})
        return () => h(UIForm, {
            class: 'grid w-96 max-w-full grid-cols-1 gap-4',
            modelValue: model.value,
            'onUpdate:modelValue': value => { model.value = value },
        }, () => [
            h(UIDate<UI.Icon.Name>, { name: 'release.date', 'aria-label': 'Release date' }),
            h(UITime<UI.Icon.Name>, { name: 'release.time', 'aria-label': 'Release time' }),
            h(UITextarea<UI.Icon.Name, string, ModelModifiers>, { name: 'notes', placeholder: 'Notes', 'aria-label': 'Notes' }),
            h(UIPincode, { name: 'code', 'aria-label': 'Code' }),
            h(UICheckbox, { name: 'confirmed', label: 'Confirm release' }),
            h(UISwitch, { name: 'notify', label: 'Notify team' }),
            h('output', { class: 'min-w-0 font-mono text-sm wrap-anywhere whitespace-pre-wrap' }, JSON.stringify(model.value, null, 2)),
        ])
    },
}
