<script setup>
const props = defineProps({ scene: Number })
const colors = [
    ['#241952', '#7565c8', '#fcc4db', '#ffefd3', '#594793', '#413479', '#211849'],
    ['#073442', '#139687', '#d3f5b2', '#faffdf', '#238579', '#105c5c', '#062f43'],
    ['#b43965', '#fa8559', '#ffdfa1', '#fff7c6', '#d65445', '#9b3456', '#411b47'],
]
const c = computed(() => colors[props.scene])
const id = useId()
const hills = computed(() =>
    Array.from({ length: 3 }, (_, j) => {
        let points = 'M0 210 '
        for (let i = 0; i <= 600; i += 3) {
            const x = i / 600
            const y =
                108 +
                j * 32 +
                (30 - j * 4) * Math.cos(x * 6 + props.scene * 3 + j * 1.9) +
                11 * Math.sin(x * 16 + props.scene * 3 + j * 2) +
                3 * Math.cos(x * 42 + j) +
                2 * Math.sin(i * 13 + j)
            points += 'L' + i + ' ' + y.toFixed(1) + ' '
        }
        return points + 'L600 210Z'
    }),
)
</script>
<template>
    <svg viewBox="0 0 600 210" aria-hidden="true">
        <defs>
            <linearGradient :id="id + 'sky'" x2="0" y2="1">
                <stop :stop-color="c[0]" />
                <stop offset=".55" :stop-color="c[1]" />
                <stop offset="1" :stop-color="c[2]" />
            </linearGradient>
            <filter :id="id + 'grain'">
                <feTurbulence type="fractalNoise" baseFrequency=".64" numOctaves="3" stitchTiles="stitch" />
            </filter>
        </defs>
        <rect width="600" height="210" :fill="'url(#' + id + 'sky)'" />
        <circle
            v-for="i in 45"
            :key="i"
            :cx="(i * 197) % 600"
            :cy="(i * i * 13) % 94"
            :r="i % 6 === 0 ? 1.5 : 0.65"
            fill="white"
            opacity=".72"
        />
        <g :transform="'translate(' + [392, 175, 324][scene] + ' 91)'">
            <circle v-for="r in [76, 99, 125]" :key="r" :r="r" stroke="white" fill="none" opacity=".22" />
            <circle r="56" :fill="c[3]" />
        </g>
        <path v-for="(d, i) in hills" :key="d" :d="d" :fill="c[i + 4]" />
        <rect
            width="600"
            height="210"
            :filter="'url(#' + id + 'grain)'"
            opacity=".18"
            style="mix-blend-mode: screen"
        />
    </svg>
</template>
<style scoped>
svg {
    display: block;
    width: 100%;
    border: 1px solid var(--ui-border);
    border-radius: calc(var(--ui-radius) * 1.5);
}
</style>
