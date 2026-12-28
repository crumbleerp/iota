<script setup>
import { useMediaQuery } from '@vueuse/core'
const compact = useMediaQuery('(max-width: 880px)')
const tracks = [
    { title: 'Afterglow', artist: 'Iota Ensemble', tint: '#ff6739', notes: [57, 64, 69, 72, 76, 71, 64, 67] },
    { title: 'Blue Hour', artist: 'Iota Ensemble', tint: '#619aff', notes: [50, 57, 65, 69, 72, 64, 62, 57] },
    { title: 'Soft Focus', artist: 'Iota Ensemble', tint: '#b089ff', notes: [53, 60, 67, 69, 72, 77, 76, 67] },
]
const queue = tracks.map((track, value) => ({ ...track, value, label: track.title }))
const index = ref(0)
const track = computed(() => tracks[index.value])
const position = ref(0)
const playing = ref(false)
const duration = 32
let context, source, start, frame, output
const volume = ref(65)
watch(volume, (value) => output?.gain.setTargetAtTime(value / 100, context.currentTime, 0.015))
const buffers = new Map()
// Render a short original arpeggio locally, with a soft attack and overlapping tails.
function render(notes) {
    const rate = 22050
    const buffer = context.createBuffer(1, duration * rate, rate)
    const samples = buffer.getChannelData(0)
    for (let beat = 0; beat < 64; beat++) {
        const pitch = notes[beat % 8] + [0, -2, -5, 0][Math.floor(beat / 16)]
        const frequency = 440 * 2 ** ((pitch - 69) / 12)
        const offset = (beat * rate) / 2
        for (let i = 0; i < Math.min(rate * 3, samples.length - offset); i++) {
            const t = i / rate
            const angle = 2 * Math.PI * frequency * t
            const tone =
                Math.sin(angle) + 0.2 * Math.sin(angle * 2.003) + (beat % 4 === 0 ? 0.7 * Math.sin(angle / 2) : 0)
            samples[offset + i] +=
                0.16 *
                tone *
                Math.min(1, t * 36) *
                Math.exp(-2 * t) *
                Math.min(1, (samples.length - offset - i) / 1000)
        }
    }
    return buffer
}
function pause() {
    cancelAnimationFrame(frame)
    source?.stop()
    source = null
    playing.value = false
}
function play() {
    context ??= new AudioContext()
    context.resume()
    source = context.createBufferSource()
    if (!buffers.has(index.value)) buffers.set(index.value, render(track.value.notes))
    source.buffer = buffers.get(index.value)
    if (!output) {
        output = context.createGain()
        output.gain.value = volume.value / 100
        output.connect(context.destination)
    }
    source.connect(output)
    if (position.value >= duration) position.value = 0
    start = context.currentTime - position.value
    source.start(0, position.value)
    playing.value = true
    function tick() {
        position.value = Math.min(duration, Math.floor((context.currentTime - start) * 20) / 20)
        if (position.value >= duration) {
            pause()
            position.value = 0
            if (index.value < tracks.length - 1) {
                index.value++
                play()
            }
            return
        }
        frame = requestAnimationFrame(tick)
    }
    tick()
}
function seek(value) {
    position.value = value
    if (playing.value) {
        pause()
        play()
    }
}
function select(i) {
    index.value = (i + tracks.length) % tracks.length
    seek(0)
}
onDeactivated(pause)
onBeforeUnmount(() => {
    pause()
    context?.close()
})
</script>
<template>
    <UICard>
        <div class="player">
            <UITransition mode="out-in">
                <div class="sleeve" :key="index" :style="{ '--ink': track.tint }">
                    <div class="disc" :class="{ playing }"></div>
                    <div class="art">
                        <svg viewBox="0 0 300 300" aria-hidden="true">
                            <defs>
                                <filter id="paper"><feTurbulence baseFrequency=".72" numOctaves="3" /></filter>
                            </defs>
                            <g :transform="'rotate(' + (-32 + index * 30) + ' 150 150)'">
                                <ellipse
                                    v-for="n in 30"
                                    :key="n"
                                    :cx="140 + Math.sin(n / 9) * 48"
                                    :cy="n * 8 + 30"
                                    :rx="138 - 37 * Math.cos(n / 5)"
                                    ry="49"
                                    stroke="#19151e"
                                    stroke-width="4"
                                    fill="none"
                                />
                            </g>
                            <rect width="300" height="300" filter="url(#paper)" opacity=".32" />
                        </svg>
                        <strong>{{ track.title }}</strong><small>IOTA RECORDS　/　0{{ index + 1 }}</small>
                    </div>
                </div>
            </UITransition>
            <div class="transport">
                <div class="row">
                    <UIBadge label="Studio sessions" variant="soft" color="primary" /><span
                        >0{{ index + 1 }} / 03</span
                    >
                </div>
                <UITransition mode="out-in"
                    ><h2 :key="index">{{ track.title }}</h2></UITransition
                >
                <span>{{ track.artist }}</span>
                <UITransition mode="out-in"
                    ><div class="wave" :key="index" aria-hidden="true">
                        <i
                            v-for="n in 80"
                            :key="n"
                            :style="{
                                height:
                                    Math.round(15 + 68 * Math.abs(Math.cos(n * 0.74) * Math.sin(n * 0.153 + index))) +
                                    '%',
                                background: n <= (position * 80) / duration ? track.tint : undefined,
                            }"
                        /></div
                ></UITransition>
                <UISlider
                    :model-value="position"
                    :max="duration"
                    :step="0.1"
                    aria-label="Playback position"
                    @update:model-value="seek"
                />
                <div class="row">
                    <span>0:{{ String(Math.floor(position)).padStart(2, '0') }}</span
                    ><span>0:32</span>
                </div>
                <div class="row playback">
                    <div class="controls">
                        <UIButton
                            icon="skip-back"
                            aria-label="Previous track"
                            variant="ghost"
                            @click="select(index - 1)"
                        />
                        <UIButton
                            color="primary"
                            size="xl"
                            :aria-label="playing ? 'Pause' : 'Play'"
                            @click="playing ? pause() : play()"
                            ><UIIcon name="play-pause" :active="playing" :size="24"
                        /></UIButton>
                        <UIButton
                            icon="skip-forward"
                            aria-label="Next track"
                            variant="ghost"
                            @click="select(index + 1)"
                        />
                    </div>
                    <div class="volume">
                        <UIIcon name="volume-2" /><UISlider v-model="volume" aria-label="Volume" size="sm" />
                    </div>
                </div>
            </div>
        </div>
        <template #footer>
            <div class="queue">
                <UITabs
                    label="Track list"
                    :model-value="index"
                    :items="queue"
                    :content="false"
                    :orientation="compact ? 'vertical' : 'horizontal'"
                    variant="ghost"
                    size="xl"
                    @update:model-value="select"
                >
                    <template #leading="{ item }"
                        ><span class="mini" :style="{ backgroundColor: item.tint }"></span
                    ></template>
                    <template #default="{ item }"
                        ><span class="track"
                            ><small>0{{ item.value + 1 }}　/　0:32</small>{{ item.label }}</span
                        ></template
                    >
                    <template #trailing="{ item }">
                        <span class="status"
                            ><UITransition
                                ><UIIcon v-if="index === item.value" name="volume-2" :loop="playing" /></UITransition
                        ></span>
                    </template>
                </UITabs>
            </div>
        </template>
    </UICard>
</template>
<style scoped>
.player {
    display: grid;
    grid-template-columns: 1fr 1.06fr;
    align-items: center;
    gap: 5%;
    padding: 1cqw;
}
.sleeve {
    position: relative;
    width: 74%;
    aspect-ratio: 1;
}
.disc,
.art,
.art svg {
    position: absolute;
    inset: 0;
}
.disc {
    left: 35%;
    width: 100%;
    border-radius: 50%;
    background:
        radial-gradient(circle, #222 1%, var(--ink) 1.5% 29%, #141414 29% 31%, transparent 31%),
        repeating-radial-gradient(circle, #0006 0 1px, transparent 1px 3px),
        repeating-conic-gradient(#101014, #494951 40deg, #161618 72deg, #101014 120deg);
    box-shadow: 0 8px 20px #0004;
}
.art {
    background: var(--ink);
    border-radius: 5px;
    overflow: hidden;
    box-shadow: 4px 8px 24px #0005;
    color: white;
}
.art strong,
.art small {
    position: absolute;
    left: 6%;
    line-height: 1;
}
.art strong {
    top: 6%;
    font-size: 4.2cqw;
    letter-spacing: -0.065em;
}
.art small {
    bottom: 6%;
    font: 600 1cqw monospace;
}
.row {
    justify-content: space-between;
    font-variant-numeric: tabular-nums;
}
.transport > span,
.row > span:last-child,
.row:last-of-type span {
    color: var(--ui-text-muted);
    font-size: 14px;
}
h2 {
    font-size: clamp(28px, 4cqw, 48px);
    letter-spacing: -0.05em;
    font-weight: 650;
    margin-top: 6px;
}
.controls,
.wave {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    margin-top: 6px;
}
.wave {
    height: 48px;
    gap: 3px;
}
.wave i {
    flex: 1;
    background: currentColor;
    opacity: 0.62;
    border-radius: 5px;
}
@media (prefers-reduced-motion: no-preference) {
    .disc {
        animation: spin 6s linear infinite paused;
    }
    .playing {
        animation-play-state: running;
    }
}
@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}
@container (max-width:680px) {
    .player {
        grid-template-columns: 1fr;
        gap: 26px;
    }
    .sleeve {
        width: 60%;
        margin-left: 9%;
    }
    .art strong {
        font-size: 8cqw;
    }
    .art small {
        font-size: 2cqw;
    }
}

.playback {
    margin-top: 6px;
}
.volume {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
    gap: 10px;
    width: 34%;
}
.status {
    display: grid;
    place-items: center;
    width: 1.25em;
    height: 1.25em;
}
.queue {
    display: flex;
    justify-content: center;
}
.track {
    display: block;
    text-align: left;
    min-width: 12cqw;
    font-size: 15px;
}
.queue small {
    display: block;
    color: var(--ui-text-muted);
    font-size: 11px;
    font-variant-numeric: tabular-nums;
}
.mini {
    width: 36px;
    height: 36px;
    border-radius: 6px;
    background-image: repeating-radial-gradient(ellipse at 85% 60%, #18141e 0 2px, transparent 2px 5px);
}
@container (max-width:680px) {
    .queue {
        justify-content: flex-start;
    }
    .volume {
        width: 30%;
    }
    .controls {
        gap: 2px;
    }
}
</style>
