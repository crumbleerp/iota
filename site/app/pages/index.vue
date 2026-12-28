<script setup>
import { pages, start, catalog } from '../../.cache/content/index.json'
useHead({ title: 'Iota · UI components for Nuxt and Vue' })
</script>
<template>
    <UIContainer
        ><div class="home">
            <h1>Build with Iota</h1>
            <p>
                {{ pages.filter((p) => p.component).length }} components for Nuxt and Vue. Explore live examples,
                customize your theme and check the API as you build.
            </p>
            <div class="row">
                <UIButton color="primary" :to="start" label="Get started" /><UIButton
                    :to="catalog"
                    variant="outline"
                    label="Components"
                />
            </div>
            <picture
                ><source media="(prefers-reduced-motion: reduce)" :srcset="'/docs/assets/header.png'" />
                <img :src="'/docs/assets/header.webp'" alt="Iota in dark and light mode"
            /></picture></div
    ></UIContainer>
</template>
<style scoped>
.home {
    display: grid;
    justify-items: center;
    gap: 24px;
    text-align: center;
    padding: 9vh 0 40px;
}
h1 {
    font-size: clamp(44px, 6vw, 86px);
    line-height: 1.1;
    font-weight: 700;
    letter-spacing: -0.06em;
}
p {
    max-width: 540px;
    font-size: 19px;
}
picture {
    margin-top: 20px;
}
</style>
