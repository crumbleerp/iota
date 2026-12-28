<script setup lang="ts">
    import { prefersReducedMotion } from '../../../composables/useMotion'
    import UICard from '../../element/card/Card.vue'
    import UIIcon from '../../element/icon/Icon.vue'
    import recipe from './Quote.theme'

    const props = defineProps<{ theme?: Partial<Record<keyof typeof recipe.slots, string>> }>()
    const mark = useTemplateRef<{ play: () => Promise<void> }>('mark')
    const styles = recipe()

    function play(event: PointerEvent) {
        if (event.pointerType === 'touch' || prefersReducedMotion()) return
        void mark.value?.play()
    }
</script>

<template>
    <UICard as="blockquote" variant="soft" @pointerenter="play">
        <div :class="styles.container({ class: props.theme?.container })">
            <UIIcon ref="mark" name="quote" size="1.25em" aria-hidden="true" :class="styles.mark({ class: props.theme?.mark })" />
            <div :class="styles.message({ class: props.theme?.message })"><slot /></div>
        </div>
    </UICard>
</template>
