<script setup lang="ts">
    import UIRipple from '../../element/ripple/Ripple.vue'
    import recipe from './ColorfulRipple.theme'

    const props = defineProps<{
        color?: keyof typeof recipe.variants.color
        variant?: keyof typeof recipe.variants.variant
        theme?: { ripple?: string }
    }>()

    const ripple = useTemplateRef<InstanceType<typeof UIRipple>>('ripple')
    const styles = computed<ReturnType<typeof recipe>>(() => recipe({ color: props.color, variant: props.variant }))

    defineExpose({ play: (event?: MouseEvent) => ripple.value?.play(event) })
</script>

<template>
    <UIRipple ref="ripple" :color="color" :theme="{ layer: styles.layer(), ripple: styles.ripple({ class: theme?.ripple }) }" />
</template>
