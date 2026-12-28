import { h, ref } from 'vue'
import { UI_SIZES } from '../../../ui.const'
import Button from '../../element/button/Button.vue'
import Popover from '../../overlay/popover/Popover.vue'
import { COLOR_PICKER_GAMUTS } from './ColorPicker.const'
import colors from './ColorPicker.utils'
import ColorPicker from './ColorPicker.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

/** Initial sRGB swatch for picker examples. */
const COLOR_PICKER_INITIAL = '#78716C'

const meta = {
    title: 'Form/ColorPicker',
    component: ColorPicker,
    args: { defaultValue: COLOR_PICKER_INITIAL, size: 'md', format: 'hex', throttle: 50, disabled: false },
    argTypes: {
        size: { control: 'inline-radio', options: UI_SIZES },
        format: { control: 'inline-radio', options: Object.keys(colors.formats) },
        gamut: { control: 'inline-radio', options: COLOR_PICKER_GAMUTS },
        throttle: { control: { type: 'range', min: 0, max: 500, step: 10 } },
    },
    render: args => () => h(ColorPicker, args),
} satisfies Meta<typeof ColorPicker>

/** Compare standalone color planes and keyboard navigation. */
export default meta

/** Bind a hexadecimal model. */
export const Default: StoryObj<typeof meta> = {}

/** Initialize the picker without an external model. */
export const DefaultValue: StoryObj<typeof meta> = {
    args: { defaultValue: '#00BCD4' },
    render: args => () => h(ColorPicker, args),
}

/** Emit red, green and blue channels. */
export const RGB: StoryObj<typeof meta> = { args: { format: 'rgb' } }

/** Emit hue, saturation and lightness. */
export const HSL: StoryObj<typeof meta> = { args: { format: 'hsl' } }

/** Emit four print channels. */
export const CMYK: StoryObj<typeof meta> = { args: { format: 'cmyk' } }

/** Emit perceptual lightness and opponent channels. */
export const CIELab: StoryObj<typeof meta> = { args: { format: 'lab' } }

/** Start with the Iota primary in OKLCH. */
export const OKLCH: StoryObj<typeof meta> = {
    args: { format: 'oklch', defaultValue: 'oklch(70.2% 0.183 293.541)' },
}

/** Mark the Display P3 boundary for a wide-gamut source. */
export const DisplayP3: StoryObj<typeof meta> = {
    args: { format: 'oklch', gamut: 'display-p3', defaultValue: 'color(display-p3 1 0.3 0.1)' },
}

/** Limit model updates while dragging. */
export const Throttle: StoryObj<typeof meta> = { args: { throttle: 100 } }

/** Compare the five control sizes. */
export const Size: StoryObj<typeof meta> = {
    render: args => () => h('div', { class: 'flex flex-wrap items-end justify-center gap-8 p-2' },
        UI_SIZES.map(size => h('div', { class: 'grid gap-3' }, [
            h('span', { class: 'font-mono text-xs' }, size),
            h(ColorPicker, { ...args, size }),
        ]))),
}

/** Block pointer and keyboard edits. */
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true } }

/** Reflect the chosen color on the popover trigger. */
export const ColorChooser: StoryObj<typeof meta> = {
    parameters: { layout: 'fullscreen' },
    render: args => {
        const state = ref<{ value?: string }>({})
        return () => h('div', { class: 'flex justify-center pt-12' }, [h(Popover, { location: 'bottom', arrow: true }, {
            default: () => h(Button, { label: 'Choose color', variant: 'outline' }, {
                leading: () => h('span', { class: 'size-4 rounded-md', style: { backgroundColor: colors.read(state.value.value ?? args.defaultValue ?? COLOR_PICKER_INITIAL) } }),
            }),
            content: () => h('div', { class: 'p-4' }, [
                h(ColorPicker, { ...args, modelValue: state.value.value, 'onUpdate:modelValue': (value?: string) => { state.value.value = value } }),
            ]),
        })])
    },
}
