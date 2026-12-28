<script setup>
import { version } from '../../.cache/content/index.json'
defineEmits(['home'])
</script>

<template>
    <div class="inline-flex items-center gap-2">
        <UIButton to="/" aria-label="Iota home" color="neutral" variant="ghost" size="sm" @click="$emit('home')">
            <img class="brandmark" src="../../../assets/logo-light.svg" alt="Iota" />
        </UIButton>
        <UIBadge color="neutral" size="sm" :label="'v' + version" variant="soft" />
    </div>
</template>

<style scoped>
.brandmark {
    margin-bottom: 2px;
    width: 60px;
}
.dark .brandmark {
    content: url(../../../assets/logo.svg);
}
</style>
