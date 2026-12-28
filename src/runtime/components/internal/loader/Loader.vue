<script setup lang="ts">
    import UIIcon from '../../element/icon/Icon.vue'

    defineProps<{ icon?: UI.Icon.Groups['leading'][number] }>()
</script>

<template>
    <UIIcon v-bind="icon ?? { name: 'loader-circle' }" aria-hidden="true" data-ui-loader class="motion-safe:loader-spin" />
</template>
