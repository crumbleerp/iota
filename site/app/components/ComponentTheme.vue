<script setup>
import { repo } from '../../.cache/content/index.json'
const props = defineProps({ theme: Object })
const open = ref(false)
const large = computed(() => props.theme.code.split('\n').length > 7)
</script>
<template>
    <section id="component-theme">
        <h2 class="section-title"><a href="#component-theme">Theme</a></h2>
        <div class="frame">
            <header><b>TS</b> {{ theme.name }}</header>
            <div :class="{ collapsed: large && !open }"><UIMarkdown :value="'```ts\n' + theme.code + '\n```'" /></div>
            <footer v-if="large">
                <UIButton
                    size="sm"
                    variant="soft"
                    color="neutral"
                    :aria-expanded="open"
                    :icon="open ? 'chevron-up' : 'chevron-down'"
                    :label="open ? 'Collapse code' : 'Expand code'"
                    @click="open = !open"
                />
            </footer>
        </div>
        <a :href="repo + '/blob/main/' + theme.path" target="_blank" rel="noopener"
            >View the full theme on GitHub <UIIcon name="external-link" :size="16"
        /></a>
    </section>
</template>
<style scoped>
.frame,
a {
    margin-top: 16px;
    border: 1px solid var(--ui-border);
    border-radius: 12px;
    overflow: hidden;
    font-size: 14px;
}
header,
a {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 16px;
}
header {
    border-bottom: 1px solid var(--ui-border);
}
b {
    color: var(--ui-info);
    font-size: 12px;
}
.frame :deep(pre) {
    border: 0;
    border-radius: 0;
}
.collapsed {
    max-height: 10rem;
    overflow: hidden;
    mask-image: linear-gradient(black 50%, transparent);
}
footer {
    display: flex;
    justify-content: center;
    padding: 12px;
    background: var(--ui-bg-elevated);
}
.collapsed + footer {
    margin-top: -3rem;
    position: relative;
    background: transparent;
}
a {
    border-style: dashed;
    justify-content: space-between;
}
a:hover {
    border-color: var(--ui-text);
}
</style>
