<script setup lang="ts" generic="Name extends UI.Icon.Name">
    import { pressControl } from '../../../composables/useControlIcons'
    import ColorfulRipple from '../../internal/colorful-ripple/ColorfulRipple.vue'
    import IconGlyph from '../../internal/icon-glyph/IconGlyph.vue'
    import { renderHint } from '../../overlay/tooltip/Tooltip.utils'
    import recipe from './Icon.theme'
    import type { Hint } from '../../overlay/tooltip/Tooltip.types'
    import type { FunctionalComponent } from 'vue'

    defineOptions({ inheritAttrs: false })
    const props = defineProps<Hint & {
        name: Name & (Name extends `vadivam:${infer K}` ? K extends keyof UI.Icon.Catalog ? Name : never : Name)
        loop?: boolean & (UI.Icon.Local<NoInfer<Name>> extends UI.Icon.Playable ? boolean : never)
        /** A named pose from the icon definition. Takes precedence over active. */
        state?: string & UI.Icon.State<NoInfer<Name>>
        active?: boolean & (UI.Icon.Local<NoInfer<Name>> extends UI.Icon.Binary ? boolean : never)
        label?: string
        onClick?: ((event: MouseEvent) => void) | ((event: MouseEvent) => void)[]
        embedded?: boolean
        compact?: boolean
        disabled?: boolean
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
        size?: string | number
        /** Milliseconds between loops or before a state change. */
        delay?: number & (UI.Icon.Local<NoInfer<Name>> extends UI.Icon.Motion ? number : never)
        speed?: number & (Extract<UI.Icon.Local<NoInfer<Name>>, UI.Icon.Motion> extends never ? never : number)
    } & /* @vue-ignore */ UI.Icon.Preview<NoInfer<Name>>>()

    const glyph = useTemplateRef<InstanceType<typeof IconGlyph>>('glyph')
    const ripple = useTemplateRef<InstanceType<typeof ColorfulRipple>>('ripple')
    const styles = recipe()

    const methods = {
        async press(event: MouseEvent) {
            if (props.disabled) return
            await pressControl(event, ripple.value, event.currentTarget as Element, props.onClick)
        },
        async play() {
            await glyph.value?.play()
        },
    }

    const attrs = computed<InstanceType<typeof IconGlyph>['$props']>(() => ({
        name: props.name,
        size: props.size,
        state: props.state,
        active: props.active,
        loop: props.loop,
        delay: props.delay,
        speed: props.speed,
    }))

    const Surface: FunctionalComponent = (_, { slots }) => renderHint(props.tooltip, props.label ?? props.name, () => slots.default?.() ?? [])

    defineExpose({ play: methods.play })
</script>

<template>
    <Surface>
        <button
            v-if="onClick && !embedded"
            v-bind="$attrs"
            type="button"
            :aria-label="label || name"
            :disabled="disabled"
            :class="styles.base({ compact: !!compact, class: theme?.base })"
            @click.stop="methods.press"
        >
            <ColorfulRipple ref="ripple" variant="ghost" :theme="{ ripple: theme?.ripple }" />
            <IconGlyph ref="glyph" v-bind="attrs" :class="styles.glyph({ class: theme?.glyph })" />
        </button>
        <IconGlyph v-else ref="glyph" v-on="embedded && onClick && !disabled ? { click: onClick } : {}" v-bind="{ ...attrs, ...$attrs }" :label="label" />
    </Surface>
</template>
