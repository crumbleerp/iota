import { useTransition } from '@vueuse/core'
import { h, ref } from 'vue'
import { UI_COLORS, UI_SIZES } from '../../../ui.const'
import Button from '../../element/button/Button.vue'
import UIProgress from '../../element/progress/Progress.vue'
import UIFieldForm from '../field-form/FieldForm.vue'
import UIForm from '../form/Form.vue'
import { UPLOAD_LAYOUTS, UPLOAD_POSITIONS } from './Upload.const'
import UploadControl from './Upload.vue'
import type { Upload } from './Upload.types'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const Control = UploadControl<Upload.Item>
const UIButton = Button<UI.Icon.Name>
const files = [{ name: 'Cover.png', size: 832941 }, { name: 'Release notes.pdf', size: 172008 }]
const frame = 'grid w-full max-w-sm grid-cols-1 gap-3'
const meta = {
    title: 'Form/Upload',
    component: Control,
    args: { label: 'Choose a file', description: 'Or drop it here', size: 'md' },
    argTypes: {
        size: { control: 'inline-radio', options: UI_SIZES },
        color: { control: 'select', options: UI_COLORS },
        layout: { control: 'inline-radio', options: UPLOAD_LAYOUTS },
        position: { control: 'inline-radio', options: UPLOAD_POSITIONS },
        variant: { control: 'inline-radio', options: ['area', 'button'] },
    },
    render: args => () => h('div', { class: frame }, [h(Control, args)]),
} satisfies Meta<typeof Control>

/** Select files locally and inspect them before sending. */
export default meta

/** Choose a file or drop one onto the surface. */
export const Default: StoryObj<typeof meta> = {}

/** Use the pencil to replace one image while preserving the rest of the selection. */
export const ImageEditor: StoryObj<typeof meta> = { args: { multiple: true, layout: 'list', label: 'Choose files' } }

/** Add files in several batches and remove them individually. */
export const Multiple: StoryObj<typeof meta> = { args: { multiple: true, label: 'Choose files', description: 'Or drop them here' } }

/** Turn off dropping and keep the native picker. */
export const Dropzone: StoryObj<typeof meta> = { args: { dropzone: false, description: 'Browse your device' } }

/** Use a separate action to open the picker. */
export const Interactive: StoryObj<typeof meta> = {
    render: () => () => h('div', { class: frame }, [
        h(Control, { interactive: false, label: 'Drop a file here' }, {
            actions: ({ open }: Upload.Actions) => h(UIButton, { label: 'Browse', size: 'sm', onClick: open }),
        }),
    ]),
}

/** Restrict both the picker and dropped files to images. */
export const Accept: StoryObj<typeof meta> = { args: { accept: 'image/*', label: 'Choose an image' } }

/** Explain what the user should attach. */
export const Label: StoryObj<typeof meta> = { args: { label: 'Attach release notes' } }

/** List the supported document formats. */
export const Description: StoryObj<typeof meta> = { args: { accept: '.pdf,.txt', description: 'PDF or plain text' } }

/** Change the leading symbol. */
export const Icon: StoryObj<typeof meta> = { args: { icon: 'folder' } }

/** Compare the semantic colors on highlighted drop targets. */
export const Color: StoryObj<typeof meta> = {
    render: () => () => h('div', { class: frame }, UI_COLORS.map(color => h(Control, { color, label: color, highlight: true, size: 'xs' }))),
}

/** Use a compact picker in a toolbar. */
export const Variant: StoryObj<typeof meta> = { args: { variant: 'button', description: undefined } }

/** Compare spacing and icon sizes. */
export const Size: StoryObj<typeof meta> = {
    render: () => () => h('div', { class: frame }, UI_SIZES.map(size => h(Control, { size, label: size }))),
}

/** Compare grid and list previews with the same files. */
export const Layout: StoryObj<typeof meta> = {
    render: () => () => h('div', { class: frame }, UPLOAD_LAYOUTS.map(layout => h(Control, { layout, multiple: true, label: layout, modelValue: files }))),
}

/** Place the list inside or below the drop target. */
export const Position: StoryObj<typeof meta> = {
    render: () => {
        const documents = [{ name: '20261123_122642_598c4a4f1a8f423eba5bbc1c7e51.png', size: 2097152 }, files[1]!]
        return () => h('div', { class: frame }, UPLOAD_POSITIONS.map(position => h(Control, {
            position, layout: 'list', multiple: true, label: position, modelValue: documents,
        })))
    },
}

/** Keep existing files alongside new local selections. */
export const CustomFileItems: StoryObj<typeof meta> = {
    args: { multiple: true, modelValue: files, layout: 'list', label: 'Add files', description: undefined },
}

/** Simulate transfer progress locally after selecting a file. */
export const UploadStatus: StoryObj<typeof meta> = {
    render: () => {
        const target = ref<number>(0)
        const progress = useTransition(target, { duration: 2400 })
        return () => h('div', { class: frame }, [
            h(Control, { layout: 'list', label: 'Choose a file', 'onUpdate:modelValue': value => { if (value) target.value += 100 } }, {
                'files-bottom': () => h(UIProgress, { modelValue: Math.max(0, progress.value - target.value + 100), 'aria-label': 'Simulated transfer' }),
            }),
        ])
    },
}

/** Submit the form without a document to see the validation error. */
export const FormValidation: StoryObj<typeof meta> = {
    render: () => {
        const model = ref<{ attachment?: File }>({})
        return () => h(UIForm<{ attachment?: File }>, {
            class: frame, modelValue: model.value,
            'onUpdate:modelValue': value => { model.value = value },
            validate: () => model.value.attachment ? [] : [{ name: 'attachment', message: 'Choose a document' }],
        }, () => [
            h(UIFieldForm, { name: 'attachment', label: 'Document', required: true }, () => h(Control, { name: 'attachment', layout: 'list' })),
            h(UIButton, { type: 'submit', label: 'Validate' }),
            h('output', model.value.attachment?.name),
        ])
    },
}

/** Drop a mix of images and documents to see which files were rejected. */
export const RejectedFiles: StoryObj<typeof meta> = {
    render: () => {
        const rejected = ref<File[]>([])
        return () => h('div', { class: frame }, [
            h(Control, { multiple: true, label: 'Choose images', accept: 'image/*', onReject: (items: File[]) => { rejected.value = items } }),
            h('output', { class: 'text-error' }, rejected.value.map(file => file.name).join(', ')),
        ])
    },
}

/** Provide a custom trigger for a profile photo. */
export const DefaultSlot: StoryObj<typeof meta> = {
    render: () => () => h(Control, { accept: 'image/*' }, {
        default: ({ files, open }: Upload.Actions) => h(UIButton, { icon: 'user', label: Array.isArray(files) ? undefined : files?.name ?? 'Choose profile photo', onClick: open }),
    }),
}

/** Clear the selection above the list. */
export const FilesTop: StoryObj<typeof meta> = {
    render: () => () => h('div', { class: frame }, [
        h(Control, { multiple: true, modelValue: files, layout: 'list' }, {
            'files-top': ({ removeFile }: Upload.Actions) => h(UIButton, { label: 'Clear all', variant: 'ghost', onClick: () => removeFile() }),
        }),
    ]),
}

/** Show the number of attachments below the list. */
export const FilesBottom: StoryObj<typeof meta> = {
    render: () => () => h('div', { class: frame }, [
        h(Control, { multiple: true, modelValue: files, layout: 'list' }, {
            'files-bottom': ({ files }: Upload.Actions) => h('output', Array.isArray(files) && `${files.length} ${files.length === 1 ? 'file' : 'files'}`),
        }),
    ]),
}

/** Prevent selection and removal. */
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true, modelValue: files[0] } }

/** Adjust the shape of the drop target. */
export const Theme: StoryObj<typeof meta> = { args: { theme: { base: 'rounded-3xl' }, color: 'success' } }
