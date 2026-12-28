<script setup>
import { repo } from '../../.cache/content/index.json'
const props = defineProps({ theme: Object })
const open = ref(false)
const source = computed(() => '```ts\n' + props.theme.code + '\n```')
const large = computed(() => props.theme.code.split('\n').length > 7)
</script>
<template>
    <section id="component-theme">
        <h2 class="section-title"><a href="#component-theme">Theme</a></h2>
        <div class="frame">
            <header><b>TS</b> {{ theme.name }}</header>
            <UICollapsible v-if="large" v-model:open="open" class="disclosure" :theme="{ panel: 'w-full' }">
                <template #default>
                    <UIButton
                        size="xs"
                        variant="soft"
                        color="neutral"
                        :icon="open ? 'chevron-up' : 'chevron-down'"
                        :label="open ? 'Collapse code' : 'Expand code'"
                    />
                </template>
                <template #content>
                    <UIMarkdown :value="source" />
                </template>
            </UICollapsible>
            <UIMarkdown v-if="!open" :value="source" :class="{ preview: large }" />
        </div>
        <a :href="repo + '/blob/main/' + theme.path" target="_blank" rel="noopener"
            >View the full theme on GitHub <UIIcon name="external-link" :size="16"
        /></a>
    </section>
</template>
<style scoped>
.frame,
section > a {
    margin-top: 16px;
    border: 1px solid var(--ui-border);
    border-radius: 12px;
    overflow: hidden;
    font-size: 14px;
}
header,
section > a {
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
.frame {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
}
.preview,
.disclosure {
    grid-area: 2 / 1;
}
.preview {
    height: 10rem;
    overflow: clip;
    mask-image: linear-gradient(black 42%, transparent 85%);
}
.disclosure {
    display: flex;
    flex-direction: column-reverse;
    align-self: start;
    align-items: center;
    min-height: 10rem;
    z-index: 1;
    pointer-events: none;
}
.disclosure > :deep(*) {
    pointer-events: auto;
}
.disclosure :deep([aria-controls]) {
    margin: 0.5rem;
}
section > a {
    border-style: dashed;
    justify-content: space-between;
}
section > a:hover {
    border-color: var(--ui-text);
}
</style>
