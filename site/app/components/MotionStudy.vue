<script setup>
const curves = { Settle: [0.48, 0.04, 0.12, 1.22], Smooth: [0.4, 0, 0.2, 1], Linear: [0, 0, 1, 1] }
const name = ref('Settle')
const duration = ref(600)
const copied = ref(false)
const manual = ref(false)
const css = computed(() => 'transition: transform ' + duration.value + 'ms ' + easing.value + ';')
const dot = ref()
const block = ref()
const curve = computed(() => curves[name.value])
const path = computed(() => {
    const [x1, y1, x2, y2] = curve.value
    return 'M30 220 C' + [30 + 360 * x1, 220 - 180 * y1, 30 + 360 * x2, 220 - 180 * y2, 390, 40].join(' ')
})
const easing = computed(() => 'cubic-bezier(' + curve.value.join(', ') + ')')
function run() {
    if (!block.value || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    for (const target of [block.value, dot.value]) target.getAnimations().forEach((a) => a.cancel())
    const options = { duration: duration.value, easing: easing.value, fill: 'forwards' }
    block.value.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }], options)
    const frames = Array.from({ length: 101 }, (_, i) => {
        const t = i / 100,
            s = 1 - t
        const at = (a, b) => 3 * s * s * t * a + 3 * s * t * t * b + t ** 3
        const [x1, y1, x2, y2] = curve.value
        const x = at(x1, x2)
        return { offset: x, transform: 'translate(' + 360 * x + 'px,' + -180 * at(y1, y2) + 'px)' }
    })
    dot.value.animate(frames, { ...options, easing: 'linear' })
}
watch(
    [name, duration],
    () => {
        copied.value = false
        run()
    },
    { flush: 'post' },
)
onActivated(run)
async function copy() {
    try {
        await navigator.clipboard.writeText(css.value)
        copied.value = true
    } catch {
        manual.value = true
    }
}
</script>
<template>
    <UICard>
        <div class="study">
            <div>
                <svg viewBox="0 0 420 250" role="img" :aria-label="name + ' easing curve'">
                    <circle
                        v-for="n in 435"
                        :key="n"
                        :cx="14 * ((n - 1) % 29) + 14"
                        :cy="14 * Math.floor((n - 1) / 29) + 26"
                        r="1.35"
                        fill="currentColor"
                        opacity=".2"
                    />
                    <path d="M30 220L390 40" stroke="currentColor" stroke-dasharray="5 6" opacity=".35" />
                    <path :d="path" fill="none" stroke="var(--ui-text)" stroke-width="4" />
                    <circle ref="dot" cx="30" cy="220" r="10" fill="currentColor" />
                </svg>
                <div class="track">
                    <div ref="block"><i /></div>
                </div>
            </div>
            <div class="settings">
                <UITitle title="Motion curves" description="Compare the feel of each transition." size="xl" />
                <UITabs
                    v-model="name"
                    label="Curve"
                    :content="false"
                    :items="Object.keys(curves).map((value) => ({ value, label: value }))"
                    size="sm"
                />
                <div>
                    <div class="row"><span>Duration</span><UIBadge :label="duration + ' ms'" color="neutral" /></div>
                    <UISlider color="neutral" v-model="duration" aria-label="Duration" :min="100" :max="1800" :step="50" />
                </div>
                <code>{{ manual ? css : easing }}</code>
                <div class="row">
                    <UIButton label="Replay" icon="rotate-ccw" color="neutral" @click="run" /><UIButton
                        :label="copied ? 'Copied' : 'Copy CSS'"
                        variant="soft" color="neutral"
                        @click="copy"
                    />
                </div>
            </div>
        </div>
    </UICard>
</template>
<style scoped>
.study {
    display: grid;
    grid-template-columns: 1.2fr 1fr;
    gap: 8%;
    align-items: center;
    padding: 1cqw;
}
.settings {
    display: grid;
    gap: 20px;
    min-width: 0;
}
.row {
    justify-content: space-between;
}
.track {
    padding: 0 9% 0 6%;
}
.track div {
    width: calc(100% - 36px);
}
i {
    display: block;
    width: 36px;
    height: 36px;
    border: 9px solid var(--ui-text);
    border-radius: 10px;
}
code {
    overflow-wrap: anywhere;
    font-size: 13px;
    color: var(--ui-text-muted);
}
@container (max-width:700px) {
    .study {
        grid-template-columns: 1fr;
        gap: 22px;
    }
}
</style>
