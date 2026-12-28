<script setup>
import { start, catalog } from '../../.cache/content/index.json'
const description =
    'Iota is a motion-first UI library for Nuxt and Vue. Give your product a distinctive rhythm and a tactile feel without building a design system from scratch.'
useSeoMeta({
    title: 'Iota · UI you can feel',
    description,
    ogTitle: 'Iota · UI you can feel',
    ogDescription: description,
})
const tab = ref('player')
const stage = ref()
let observer
onMounted(() => {
    // Keep the tallest visited demo at this width so scrolling never clamps between tabs.
    let width = 0
    let height = 0
    observer = new ResizeObserver(([entry]) => {
        const rect = entry.contentRect
        height = width === rect.width ? Math.max(height, rect.height) : rect.height
        width = rect.width
        stage.value.style.minHeight = height + 'px'
    })
    observer.observe(stage.value.firstElementChild)
})
onBeforeUnmount(() => observer?.disconnect())
const tabs = [
    { label: 'Player', value: 'player' },
    { label: 'Flights', value: 'flights' },
    { label: 'Editor', value: 'editor' },
]
</script>
<template>
    <UIContainer>
        <div class="home">
            <div class="intro">
                <h1>UI you can feel</h1>
                <p>{{ description }}</p>
                <div class="row">
                    <UIButton label="Get started" color="neutral" :to="start" /><UIButton
                        label="Components"
                        variant="soft"
                        color="neutral"
                        :to="catalog"
                    />
                </div>
            </div>
            <div class="choices">
                <UITabs
                    color="neutral"
                    variant="solid"
                    v-model="tab"
                    :items="tabs"
                    :content="false"
                    label="Interactive examples"
                />
            </div>
            <div ref="stage">
                <div class="panels">
                    <UITransition>
                        <KeepAlive>
                            <RecordPlayer v-if="tab === 'player'" />
                            <FlightPass v-else-if="tab === 'flights'" />
                            <PhotoStudio v-else />
                        </KeepAlive>
                    </UITransition>
                </div>
            </div>
        </div>
    </UIContainer>
</template>
<style scoped>
.home {
    max-width: 920px;
    margin: auto;
    padding: 5vh 0 56px;
    container-type: inline-size;
}
.intro {
    display: grid;
    justify-items: center;
    gap: 18px;
    text-align: center;
    margin-bottom: 32px;
}
h1 {
    font-size: clamp(42px, 7cqw, 78px);
    font-weight: 700;
    letter-spacing: -0.06em;
    line-height: 1.12;
}
p {
    max-width: 620px;
    text-wrap: balance;
    font-size: 18px;
    color: var(--ui-text-muted);
}
.panels {
    display: grid;
    align-items: start;
}
.panels > * {
    grid-area: 1/1;
    min-width: 0;
}
.choices {
    display: flex;
    justify-content: center;
    margin: 0 auto 18px;
}
</style>
