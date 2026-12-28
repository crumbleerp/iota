<script setup>
import { useMotion } from '../../../src/runtime/composables/useMotion'
import song0 from '../media/city-nights.mp3'
import cover0 from '../media/city-nights.jpg'
import song1 from '../media/night-train.mp3'
import cover1 from '../media/night-train.jpg'
import song2 from '../media/above-the-clouds.mp3'
import cover2 from '../media/above-the-clouds.jpg'
const sources = [song0, song1, song2]
const covers = [cover0, cover1, cover2]
const tracks = [
    {
        title: 'Crescent Moon',
        album: 'City Nights',
        artist: 'Purrple Cat',
        url: 'https://purrplecat.itch.io/city-nights',
        tint: '#c27967',
        duration: 142.92,
        wave: [
            11, 11, 14, 18, 12, 35, 28, 31, 29, 16, 82, 56, 79, 39, 64, 78, 55, 81, 36, 53, 77, 54, 81, 47, 72, 73,
            47, 79, 59, 64, 80, 40, 80, 56, 77, 68, 66, 71, 55, 41, 32, 31, 36, 18, 42, 30, 33, 31, 17, 84, 60, 81,
            44, 55, 86, 58, 84, 42, 68, 71, 54, 81, 38, 75, 68, 56, 83, 57, 34, 37, 26, 40, 22, 34, 35, 23, 39, 20, 8,
            0,
        ],
    },
    {
        title: 'Night Train',
        album: 'Night Train',
        artist: 'Purrple Cat',
        url: 'https://purrplecat.itch.io/night-train',
        tint: '#79958a',
        duration: 183.2,
        wave: [
            9, 14, 20, 27, 34, 58, 60, 49, 62, 46, 65, 68, 61, 69, 58, 65, 68, 67, 64, 59, 62, 72, 62, 66, 66, 56, 80,
            61, 76, 79, 58, 76, 56, 67, 67, 58, 75, 55, 68, 67, 51, 75, 50, 68, 66, 55, 65, 62, 70, 69, 49, 70, 61,
            74, 69, 57, 70, 68, 67, 86, 54, 57, 73, 63, 76, 48, 65, 73, 65, 76, 44, 34, 27, 21, 12, 9, 6, 4, 2, 1,
        ],
    },
    {
        title: 'Flying',
        album: 'Above the Clouds',
        artist: 'Purrple Cat',
        url: 'https://purrplecat.itch.io/above-the-clouds',
        tint: '#99acc1',
        duration: 178.94,
        wave: [
            6, 10, 12, 10, 23, 25, 27, 19, 33, 28, 31, 17, 42, 31, 36, 19, 77, 57, 81, 63, 82, 64, 72, 57, 84, 62, 77,
            75, 82, 69, 68, 70, 72, 71, 66, 85, 73, 77, 69, 42, 27, 35, 23, 41, 29, 43, 22, 35, 33, 34, 27, 49, 34,
            41, 20, 83, 61, 86, 65, 84, 67, 79, 59, 84, 61, 77, 74, 85, 69, 70, 45, 40, 25, 41, 27, 37, 33, 29, 16, 0,
        ],
    },
]
const index = ref(0)
const artwork = ref()
const motion = useMotion()
const visibleCover = ref(0)
const previousCover = ref(-1)
let coverAnimation
async function showCover(target, direction) {
    const image = artwork.value?.children[target]
    if (!image) return
    try {
        await image.decode()
    } catch {
        if (!image.naturalWidth) return
    }
    if (target !== index.value || !artwork.value || target === visibleCover.value) return
    // Keep the last opaque cover below the incoming one, even on a slow connection.
    previousCover.value = visibleCover.value
    visibleCover.value = target
    coverAnimation?.cancel()
    coverAnimation = motion.animate(
        image,
        [
            { transform: 'translateX(' + direction * 12 + '%)', opacity: 0 },
            { transform: 'translateX(0)', opacity: 1 },
        ],
        { easing: getComputedStyle(image).getPropertyValue('--ease-collapse').trim() || 'ease-out' },
    )
}
const track = computed(() => tracks[index.value])
const duration = computed(() => track.value.duration)
const position = ref(0)
const volume = ref(65)
const audio = ref()
const playing = ref(false)
const failed = ref(false)
const clock = (value) => Math.floor(value / 60) + ':' + String(Math.floor(value % 60)).padStart(2, '0')
let context
let gain
function setVolume() {
    const level = volume.value / 100
    if (gain) gain.gain.setTargetAtTime(level, context.currentTime, 0.01)
    else if (audio.value) audio.value.volume = level
}
watch(volume, setVolume)
onBeforeUnmount(() => context?.close())
function pause() {
    audio.value?.pause()
    playing.value = false
}
async function play() {
    const player = audio.value
    if (!player) return
    failed.value = false
    try {
        // iOS can ignore HTMLMediaElement.volume. Create the audio graph only on a play gesture.
        if (!context) {
            player.volume = 0.5
            if (player.volume !== 0.5 && window.AudioContext) {
                context = new AudioContext()
                gain = context.createGain()
                context.createMediaElementSource(player).connect(gain).connect(context.destination)
            }
        }
        setVolume()
        if (context?.state === 'suspended') await context.resume()
        await player.play()
    } catch (error) {
        if (error.name !== 'AbortError') failed.value = true
    }
}
function select(next, resume = playing.value) {
    const direction = Math.sign(next - index.value)
    index.value = (next + tracks.length) % tracks.length
    showCover(index.value, direction)
    position.value = 0
    failed.value = false
    nextTick(() => {
        if (resume && audio.value) play()
    })
}
function seek(value) {
    if (!audio.value) return
    position.value = value
    audio.value.currentTime = value
}
onDeactivated(pause)
onBeforeUnmount(pause)
</script>
<template>
    <div class="player">
        <audio
            ref="audio"
            :src="sources[index]"
            preload="metadata"
            @play="playing = true"
            @pause="playing = false"
            @ended="select(index + 1, true)"
            @timeupdate="position = $event.currentTarget.currentTime"
        />
        <div class="sleeve">
            <div class="disc" :style="{ color: tracks[visibleCover].tint }" :class="{ playing }"></div>
            <div ref="artwork" class="art">
                <img
                    v-for="(cover, i) in covers"
                    :key="cover"
                    :src="cover"
                    :alt="i === visibleCover ? tracks[i].album + ' by ' + tracks[i].artist : ''"
                    :class="{ current: i === visibleCover, previous: i === previousCover }"
                    width="700"
                    height="700"
                />
            </div>
        </div>
        <div class="transport">
            <div class="row">
                <UIBadge :label="track.album" variant="soft" color="neutral" /><span>0{{ index + 1 }} / 03</span>
            </div>
            <div class="swap">
                <UITransition variant="blur"
                    ><h2 :key="index">{{ track.title }}</h2></UITransition
                >
            </div>
            <div class="credit">
                <a :href="track.url" target="_blank" rel="noopener">{{ track.artist }}</a> ·
                <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>
            </div>
            <span v-if="failed" role="alert">Playback unavailable</span>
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
}
.sleeve {
    position: relative;
    width: 74%;
    aspect-ratio: 1;
}
.disc,
.art {
    position: absolute;
    inset: 0;
}
.disc {
    left: 35%;
    width: 100%;
    border-radius: 50%;
    background:
        radial-gradient(circle, #222 1%, currentColor 1.5% 29%, #141414 29% 31%, transparent 31%),
        repeating-radial-gradient(circle, #0006 0 1px, transparent 1px 3px),
        repeating-conic-gradient(#101014, #494951 40deg, #161618 72deg, #101014 120deg);
}
.art img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    visibility: hidden;
}
.art .current,
.art .previous {
    visibility: visible;
}
.art .current {
    z-index: 1;
}
.art {
    overflow: hidden;
    isolation: isolate;
    width: 100%;
    height: 100%;
    border: 1px solid var(--ui-border);
    border-radius: 8px;
}
.credit {
    color: var(--ui-text-muted);
    font-size: 14px;
}
.credit a:hover {
    text-decoration: underline;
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
        transition: color 280ms linear;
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
