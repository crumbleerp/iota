<script setup>
import { repo } from '../../.cache/content/index.json'
defineProps({ changes: Array })
</script>
<template>
    <section id="changelog">
        <h2 class="section-title"><a href="#changelog">Changelog</a></h2>
        <ol>
            <li v-for="group in changes" :key="group.tag">
                <span class="marker"><UIIcon name="package" :size="14" /></span>
                <div>
                    <header>
                        <UIBadge color="neutral" variant="soft" size="sm" :label="group.tag" /><time
                            :datetime="group.date"
                            >{{ group.date }}</time
                        >
                    </header>
                    <p v-for="change in group.commits" :key="change.hash">
                        <a :href="repo + '/commit/' + change.hash"
                            ><code>{{ change.hash.slice(0, 7) }}</code></a
                        >
                        — {{ change.subject }}
                    </p>
                </div>
            </li>
        </ol>
    </section>
</template>
<style scoped>
ol {
    margin-top: 24px;
}
li {
    position: relative;
    display: grid;
    grid-template-columns: 24px minmax(0, 1fr);
    gap: 12px;
    padding-bottom: 12px;
}
li:not(:last-child)::before {
    content: '';
    position: absolute;
    inset: 30px auto 6px 11px;
    width: 2px;
    background: var(--ui-border);
}
.marker {
    display: grid;
    place-items: center;
    height: 24px;
    border-radius: 50%;
    background: var(--ui-bg-elevated);
}
header {
    display: flex;
    align-items: center;
    justify-content: space-between;
}
time {
    font-size: 12px;
    color: var(--ui-text-muted);
}
p {
    margin-top: 6px;
    font-size: 14px;
    line-height: 1.65;
    color: var(--ui-text-toned);
    overflow-wrap: anywhere;
}
code {
    padding: 2px 6px;
    background: var(--ui-bg-elevated);
    border: 1px dashed var(--ui-border);
    border-radius: 6px;
    font-size: 12px;
}
a:hover {
    color: var(--ui-text);
}
</style>
