<script setup lang="ts">
    import UIBadge from '../../element/badge/Badge.vue'
    import KeySequence from '../key-sequence/KeySequence.vue'
    import type { Control } from './ControlContent.types'

    defineProps<Pick<Control.Accessories, 'badge' | 'kbds'> & { keysClass?: string, embedded?: boolean }>()
</script>

<template>
    <UIBadge v-if="badge !== undefined" data-slot="badge" size="xs" variant="soft" :embedded="embedded" v-bind="typeof badge === 'object' ? badge : { label: badge }" />
    <span v-if="kbds?.length" :class="keysClass ?? 'inline-flex items-center gap-1'"><KeySequence :keys="kbds" /></span>
</template>
