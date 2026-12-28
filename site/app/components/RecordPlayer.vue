<script setup>
import afterglow from '../media/afterglow.mp3'
import blueHour from '../media/blue-hour.mp3'
import softFocus from '../media/soft-focus.mp3'
const sources = [afterglow, blueHour, softFocus]
const tracks = [
    {
        title: 'Afterglow',
        artist: 'Iota Ensemble',
        tint: '#ff6739',
        duration: 63.16,
        wave: [
            1, 1, 1, 1, 38, 25, 11, 9, 88, 34, 56, 25, 60, 42, 54, 31, 76, 32, 56, 21, 80, 29, 54, 31, 78, 50, 57, 30,
            66, 24, 54, 32, 85, 35, 57, 20, 77, 51, 53, 33, 70, 24, 52, 29, 77, 31, 58, 37, 57, 26, 41, 17, 77, 35,
            52, 34, 88, 34, 59, 32, 60, 42, 54, 31, 76, 31, 55, 20, 80, 28, 53, 32, 78, 51, 57, 30, 35, 12, 5, 1,
        ],
    },
    {
        title: 'Blue Hour',
        artist: 'Iota Ensemble',
        tint: '#619aff',
        duration: 69.57,
        wave: [
            1, 1, 1, 1, 37, 20, 18, 12, 67, 41, 53, 19, 66, 12, 53, 31, 82, 30, 57, 28, 67, 43, 53, 31, 67, 23, 49,
            26, 81, 18, 56, 33, 74, 47, 56, 28, 74, 22, 53, 34, 70, 21, 53, 25, 73, 45, 58, 34, 63, 29, 39, 26, 83,
            25, 57, 35, 68, 43, 56, 26, 66, 12, 53, 31, 82, 29, 57, 29, 66, 43, 53, 33, 67, 23, 49, 27, 33, 7, 6, 2,
        ],
    },
    {
        title: 'Soft Focus',
        artist: 'Iota Ensemble',
        tint: '#73ac92',
        duration: 57.14,
        wave: [
            1, 1, 1, 1, 38, 23, 11, 9, 75, 29, 56, 22, 83, 23, 56, 33, 81, 54, 61, 36, 65, 24, 58, 38, 86, 36, 59, 23,
            81, 52, 58, 34, 81, 37, 57, 35, 82, 33, 60, 40, 70, 48, 59, 22, 82, 39, 57, 39, 69, 29, 43, 34, 71, 49,
            61, 40, 76, 35, 58, 24, 83, 22, 56, 33, 81, 54, 60, 35, 64, 26, 58, 39, 86, 36, 59, 23, 32, 12, 5, 1,
        ],
    },
]
const index = ref(0)
const track = computed(() => tracks[index.value])
const duration = computed(() => track.value.duration)
const position = ref(0)
const volume = ref(65)
const audio = ref()
const playing = ref(false)
const failed = ref(false)
const clock = (value) => Math.floor(value / 60) + ':' + String(Math.floor(value % 60)).padStart(2, '0')
watch(volume, (value) => {
    audio.value.volume = value / 100
})
function pause() {
    audio.value?.pause()
    playing.value = false
}
async function play() {
    failed.value = false
    audio.value.volume = volume.value / 100
    try {
        await audio.value.play()
    } catch (error) {
        if (error.name !== 'AbortError') failed.value = true
    }
}
function select(next, resume = playing.value) {
    index.value = (next + tracks.length) % tracks.length
    position.value = 0
    failed.value = false
    audio.value.src = sources[index.value]
    if (resume) play()
}
function seek(value) {
    position.value = value
    audio.value.currentTime = value
}
onDeactivated(pause)
onBeforeUnmount(pause)
</script>
<template>
    <UICard variant="soft">
        <audio
            ref="audio"
            :src="sources[index]"
            preload="metadata"
            @play="playing = true"
            @pause="playing = false"
            @ended="select(index + 1, true)"
            @timeupdate="position = audio.currentTime"
        />
        <div class="player">
            <div class="sleeve" :style="{ '--ink': track.tint }">
                <div class="disc" :class="{ playing }"></div>
                <UITransition variant="blur">
                    <div class="art" :key="index" :style="{ '--ink': track.tint }">
                        <svg viewBox="0 0 300 300" aria-hidden="true">
                            <defs>
                                <filter :id="'paper-' + index">
                                    <feTurbulence baseFrequency=".72" numOctaves="3" />
                                </filter>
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
                            <rect width="300" height="300" :filter="'url(#paper-' + index + ')'" opacity=".32" />
                        </svg>
                        <strong>{{ track.title }}</strong><small>IOTA RECORDS　/　0{{ index + 1 }}</small>
                    </div>
                </UITransition>
            </div>
            <div class="transport">
                <div class="row">
                    <UIBadge label="Studio sessions" variant="soft" color="neutral" /><span
                        >0{{ index + 1 }} / 03</span
                    >
                </div>
                <div class="swap">
                    <UITransition variant="blur"
                        ><h2 :key="index">{{ track.title }}</h2></UITransition
                    >
                </div>
                <span>{{ failed ? 'Playback unavailable' : track.artist }}</span>
                <div class="swap">
                    <UITransition variant="blur"
                        ><div class="wave" :key="index" aria-hidden="true">
                            <i
                                v-for="n in 80"
                                :key="n"
                                :style="{
                                    height: Math.min(100, 10 + track.wave[n - 1]) + '%',
                                    opacity: n <= (position * 80) / duration ? 1 : 0.35,
                                }"
                            /></div
                    ></UITransition>
                </div>
                <UISlider
                    color="neutral"
                    :model-value="position"
                    :max="duration"
                    :step="0.1"
                    aria-label="Playback position"
                    @update:model-value="seek"
                />
                <div class="row">
                    <span>{{ clock(position) }}</span><span>{{ clock(duration) }}</span>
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
                            color="neutral"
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
                        <UIIcon name="volume-2" /><UISlider
                            color="neutral"
                            v-model="volume"
                            aria-label="Volume"
                            size="sm"
                        />
                    </div>
                </div>
            </div>
        </div>
    </UICard>
</template>
<style scoped>
.swap {
    display: grid;
}
.swap > * {
    grid-area: 1/1;
}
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
}
.art {
    background: var(--ink);
    border-radius: 5px;
    overflow: hidden;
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
@container (max-width:680px) {
    .volume {
        width: 30%;
    }
    .controls {
        gap: 2px;
    }
}
</style>
