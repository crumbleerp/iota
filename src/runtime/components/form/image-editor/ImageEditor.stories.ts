import { useObjectUrl } from '@vueuse/core'
import { h, shallowRef } from 'vue'
import cover from '../../../../../docs/assets/header.png'
import palette from '../../../../../docs/identity/assets/colors/07-liquid.png'
import avatar from '../../../assets/symbol.svg'
import Button from '../../element/button/Button.vue'
import Upload from '../upload/Upload.vue'
import { EDITOR_TOOLS } from './ImageEditor.const'
import ImageEditor from './ImageEditor.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const frame = 'grid w-full max-w-4xl min-w-0 grid-cols-1 gap-3'
const meta = {
    title: 'Form/ImageEditor',
    component: ImageEditor,
    args: { src: cover, name: 'cover', format: 'image/webp', quality: 0.92, tools: [...EDITOR_TOOLS] },
    argTypes: {
        format: { control: 'select', options: ['image/webp', 'image/png', 'image/jpeg'] },
        quality: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
        tools: { control: 'check', options: EDITOR_TOOLS },
    },
    render: (args, context) => {
        const open = shallowRef<boolean>(false)
        const file = shallowRef<File>()
        const url = useObjectUrl(file)
        if (context.parameters.upload) return () => h('div', { class: frame }, [
            h(Upload<File>, { accept: 'image/*', label: 'Choose an image', fileEdit: true }),
        ])
        return () => h('div', { class: frame }, [
            h(Button<UI.Icon.Name>, {
                label: 'Edit image', class: 'justify-self-center', onClick: () => { open.value = true },
            }),
            h(ImageEditor, {
                open: open.value, 'onUpdate:open': (value: boolean) => { open.value = value },
                ...args,
                onSubmit: (result: File) => { file.value = result },
            }),
            file.value && url.value && h(Button<UI.Icon.Name>, {
                label: file.value.name, icon: 'download', to: url.value, download: file.value.name, variant: 'soft', class: 'justify-self-end',
            }),
        ])
    },
} satisfies Meta<typeof ImageEditor>

/** Crop, rotate and grade an image locally before exporting a file. */
export default meta

/** Drag the photo, zoom with the wheel or use the keyboard to refine the crop. */
export const Default: StoryObj<typeof meta> = {}

/** Use a circular guide for a square profile picture. */
export const Avatar: StoryObj<typeof meta> = { args: { src: avatar, name: 'avatar', round: true, output: { width: 512, height: 512 } } }

/** Lock the crop to a 1200 × 630 JPEG. */
export const Fixed: StoryObj<typeof meta> = { args: { output: { width: 1200, height: 630 }, format: 'image/jpeg' } }

/** Limit the longest edge to 640 pixels and expose only framing controls. */
export const Tools: StoryObj<typeof meta> = { args: { tools: ['crop', 'rotate'], output: { max: 640 }, format: 'image/png' } }

/** Adjust light, color and texture with independent sliders. */
export const Adjust: StoryObj<typeof meta> = { args: { src: palette, tools: ['adjust'] } }

/** Preview each preset on the current crop and blend its strength. */
export const Filters: StoryObj<typeof meta> = { args: { src: palette, tools: ['filters'] } }

/** Choose an image and use the pencil in its preview to edit it in place. */
export const WithUpload: StoryObj<typeof meta> = { parameters: { upload: true } }

/** Lock controls while the application saves the result. */
export const Loading: StoryObj<typeof meta> = { args: { loading: true } }

/** Retry decoding a damaged image or replace its source in Controls. */
export const Error: StoryObj<typeof meta> = { args: { src: 'data:image/png;base64,AAAA' } }
