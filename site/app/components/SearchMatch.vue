<script setup>
const props = defineProps({ text: String, term: String })
const parts = computed(() => {
    const term = props.term?.trim()
    if (!term) return [props.text]
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return props.text.split(new RegExp('(' + escaped + ')', 'gi'))
})
</script>

<template>
    <template v-for="(part, index) in parts" :key="index">
        <mark v-if="index % 2" class="bg-inverted/15 text-default">{{ part }}</mark>
        <template v-else>{{ part }}</template>
    </template>
</template>
