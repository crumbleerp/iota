<script setup>
import { useMotion } from '../../../src/runtime/composables/useMotion'
import { start } from '../../.cache/content/index.json'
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
const motion = useMotion()
let observer
onMounted(() => {
    let previous
    let resize
    observer = new ResizeObserver(([{ target }]) => {
        const contentRect = target.getBoundingClientRect()
        if (previous?.width === contentRect.width && previous.height !== contentRect.height) {
            const from = resize?.playState === 'running' ? stage.value.getBoundingClientRect().height : previous.height
            resize?.cancel()
            resize = motion.animate(stage.value, [{ height: from + 'px' }, { height: contentRect.height + 'px' }])
        }
        previous = contentRect
    })
    observer.observe(stage.value.firstElementChild, { box: 'border-box' })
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
                <UIButton label="Get started" color="neutral" :to="start" />
                <p>{{ description }}</p>
            </div>
            <div ref="stage" class="overflow-clip rounded-xl">
                <UICard variant="soft" separator :theme="{ header: 'py-3 sm:py-3' }">
                    <template #header>
                        <div class="choices">
                            <UITitle title="Examples" />
                            <UITabs
                                color="neutral"
                                size="sm"
                                variant="solid"
                                v-model="tab"
                                :items="tabs"
                                :content="false"
                                label="Interactive examples"
                            />
                        </div>
                    </template>
                    <div class="panels">
                        <UITransition>
                            <KeepAlive>
                                <RecordPlayer v-if="tab === 'player'" />
                                <FlightPass v-else-if="tab === 'flights'" />
                                <PhotoStudio v-else />
                            </KeepAlive>
                        </UITransition>
                    </div>
                </UICard>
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
    grid-template-columns: 1fr auto;
    align-items: start;
    gap: 12px 20px;
    margin-bottom: 32px;
}
h1 {
    font-size: clamp(42px, 7cqw, 78px);
    font-weight: 700;
    letter-spacing: -0.06em;
    line-height: 1.12;
}
p {
    grid-column: 1 / -1;
    max-width: 760px;
    text-wrap: balance;
    font-size: 16px;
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
    align-items: center;
    justify-content: space-between;
}
@container (max-width: 480px) {
    .intro {
        grid-template-columns: 1fr;
        justify-items: start;
    }
    .intro p {
        grid-row: 2;
    }
}
@container (max-width: 410px) {
    .choices > :first-child {
        display: none;
    }
    .choices {
        justify-content: center;
    }
}
</style>
