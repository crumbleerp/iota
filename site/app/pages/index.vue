<script setup>
import { pages, start, catalog } from '../../.cache/content/index.json'
useHead({ title: 'Iota · UI components for Nuxt and Vue' })
const palettes = {
    Aster: ['#141027', '#ad8bff', '#ffa7c4', '#7a6cff', '#ffe6dd'],
    Jade: ['#052127', '#25dfad', '#c7ff8c', '#3788ef', '#d5fff4'],
    Poppy: ['#260b15', '#ff647f', '#ffb353', '#a14cfa', '#fff3bc'],
}
const forms = ['Orbit', 'Bloom', 'Twist']
const shape = ref('Bloom')
const palette = ref('Aster')
const density = ref(104)
const motion = ref(false)
const canvas = ref()
let phase = 0,
    request,
    last
function draw() {
    const c = canvas.value
    if (!c) return
    const ctx = c.getContext('2d')
    const [bg, a, b, d, e] = palettes[palette.value]
    const tau = Math.PI * 2
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.save()
    ctx.translate(600, 390)
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 615)
    glow.addColorStop(0, a + '55')
    glow.addColorStop(1, bg)
    ctx.fillStyle = glow
    ctx.fillRect(-600, -390, 1200, 780)
    ctx.rotate(-0.4)
    const petals = { Orbit: 1, Bloom: 5, Twist: 2 }[shape.value]
    for (let i = 0; i < density.value; i++) {
        const t = (i * tau) / density.value
        const wave = Math.sin(petals * t + phase)
        const radius = 239 + wave * 41
        ctx.save()
        ctx.translate(radius * Math.cos(t) * 1.3, radius * Math.sin(t) * 0.78)
        ctx.rotate(t + Math.sin(phase + t * petals) * 0.76)
        const width = 142 + wave * 38
        const height = 80 + 48 * Math.cos(t * petals + phase)
        const line = ctx.createLinearGradient(-width, 0, width, 0)
        line.addColorStop(0, d)
        line.addColorStop(0.37, a)
        line.addColorStop(0.68, b)
        line.addColorStop(1, e)
        ctx.beginPath()
        ctx.ellipse(0, 0, width, height, 0, 0, tau)
        ctx.fillStyle = bg + '18'
        ctx.fill()
        ctx.strokeStyle = line
        ctx.lineWidth = 2.4
        ctx.stroke()
        ctx.restore()
    }
    ctx.restore()
    ctx.fillStyle = e
    ctx.font = 'bold 26px monospace'
    ctx.fillText('IOTA / 0' + (forms.indexOf(shape.value) + 1), 42, 62)
    ctx.font = '22px monospace'
    ctx.fillText(shape.value.toUpperCase() + '   —   ' + palette.value.toUpperCase(), 42, 735)
    for (const x of [64, 1136])
        for (const y of [390]) {
            ctx.fillRect(x - 10, y, 21, 1.5)
            ctx.fillRect(x, y - 10, 1.5, 21)
        }
    ctx.fillRect(1126, 719, 32, 16)
    ctx.fillRect(1100, 719, 16, 16)
    ctx.fillRect(1082, 719, 8, 16)
}
function animate(t) {
    if (last) phase += Math.min(50, t - last) * 0.00065
    last = t
    draw()
    if (motion.value) request = requestAnimationFrame(animate)
}
watch([palette, density, shape], draw)
watch(motion, (playing) => {
    cancelAnimationFrame(request)
    last = undefined
    if (playing) request = requestAnimationFrame(animate)
})
onMounted(() => {
    draw()
    motion.value = !matchMedia('(prefers-reduced-motion: reduce)').matches
})
onUnmounted(() => cancelAnimationFrame(request))
function download() {
    const a = document.createElement('a')
    a.href = canvas.value.toDataURL()
    a.download = 'iota-' + shape.value.toLowerCase() + '.png'
    a.click()
}
</script>
<template>
    <UIContainer>
        <div class="home">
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
            <section class="studio" aria-label="Interactive poster studio">
                <canvas
                    ref="canvas"
                    width="1200"
                    height="780"
                    :aria-label="shape + ' pattern in ' + palette"
                    role="img"
                />
                <UICard title="Poster studio">
                    <div class="controls">
                        <UIToggleGroup
                            v-model="shape"
                            label="Pattern"
                            :items="forms.map((value) => ({ label: value, value }))"
                            attached
                            mandatory
                        />
                        <UIFieldForm label="Palette"
                            ><UISelect v-model="palette" :items="Object.keys(palettes)" :search="false"
                        /></UIFieldForm>
                        <div class="line">
                            <UITitle title="Density" size="sm" /><UIBadge variant="soft" :label="String(density)" />
                        </div>
                        <UISlider v-model="density" aria-label="Density" :min="24" :max="180" />
                        <UISwitch v-model="motion" label="Animate" />
                    </div>
                    <template #footer
                        ><UIButton block color="primary" icon="download" label="Save PNG" @click="download"
                    /></template>
                </UICard>
            </section>
        </div>
    </UIContainer>
</template>
<style scoped>
.home {
    display: grid;
    justify-items: center;
    gap: 20px;
    text-align: center;
    padding: 6vh 0 48px;
    grid-template-columns: minmax(0, 1fr);
}
h1 {
    font-size: clamp(44px, 6vw, 80px);
    line-height: 1.1;
    font-weight: 700;
    letter-spacing: -0.06em;
}
p {
    max-width: 540px;
    font-size: 19px;
}
.studio {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 310px;
    gap: 18px;
    max-width: 1040px;
    width: 100%;
    text-align: left;
    margin-top: 20px;
}
canvas {
    width: 100%;
    height: 100%;
    min-height: 0;
    object-fit: contain;
    background: #141027;
    border-radius: var(--ui-radius);
    align-self: center;
}
.controls {
    display: grid;
    gap: 16px;
    grid-template-columns: minmax(0, 1fr);
}
.line {
    display: flex;
    justify-content: space-between;
    align-items: center;
}
@media (max-width: 1070px) {
    .studio {
        grid-template-columns: minmax(0, 1fr);
        max-width: 700px;
    }
    canvas {
        height: auto;
    }
}
</style>
