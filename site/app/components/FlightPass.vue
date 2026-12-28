<script setup>
const routes = {
    Tokyo: ['HND', '12:40', '2h 20m', 'IO 206'],
    Taipei: ['TPE', '12:05', '2h 45m', 'IO 418'],
    Osaka: ['KIX', '12:10', '1h 50m', 'IO 712'],
}
const destination = ref('Tokyo')
const route = computed(() => routes[destination.value])
const seat = ref('3A')
const confirmed = ref(false)
const occupied = ['1A', '1B', '1D', '2F', '2E', '3C', '4B', '4D', '4F', '5A', '5C', '5E']
</script>
<template>
    <UICard>
        <div class="flight">
            <div class="ticket">
                <div class="row"><UIBadge color="primary" :label="route[3]" /><span>Seoul · Economy</span></div>
                <UISelect
                    v-model="destination"
                    :items="Object.keys(routes)"
                    aria-label="Destination"
                    :search="false"
                    :disabled="confirmed"
                />
                <UITransition mode="out-in"
                    ><div class="route" :key="destination">
                        <div>ICN<small>10:20</small></div>
                        <div class="path">
                            <svg viewBox="0 -10 160 56" aria-hidden="true">
                                <path
                                    d="M2 40Q80 -30 158 40"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-dasharray="4 4"
                                />
                                <path
                                    d="M67 3h8l-6-13h4L84 3h9q8 3 0 6h-9L73 22h-4l6-13h-8l-5 4V-1Z"
                                    transform="translate(0 2) scale(1 .9)"
                                    fill="currentColor"
                                /></svg
                            ><small>{{ route[2] }}</small>
                        </div>
                        <div>
                            {{ route[0] }}<small>{{ route[1] }}</small>
                        </div>
                    </div> </UITransition
                ><UISeparator />
                <UITitle title="Choose your seat" description="Select an available seat on the cabin map." />
            </div>
            <div class="aircraft">
                <div class="cabin">
                    <svg
                        viewBox="0 0 440 400"
                        class="plane"
                        aria-hidden="true"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linejoin="round"
                        fill="none"
                    >
                        <g
                            v-for="side in [1, -1]"
                            :key="side"
                            :transform="side === 1 ? '' : 'translate(440 0) scale(-1 1)'"
                        >
                            <path d="M60 174V140Q60 130 70 130H78Q87 130 87 140V156M60 141H87" />
                            <path
                                d="M112 137L16 208 7 199 11 235 112 212Z M112 197L25 221 M178 322L116 367 115 381 210 365Z"
                                fill="currentColor"
                                fill-opacity=".09"
                            />
                            <path d="M220 3C187 3 112 49 112 105V261Q112 299 167 324L208 370Q215 379 220 379" />
                            <path
                                d="M215 27L185 34 192 47 215 42ZM180 36L160 50 167 58 188 48Z"
                                fill="currentColor"
                            />
                            <path d="M120 98V257" stroke-dasharray="8 9" stroke-width="3.5" stroke-linecap="round" />
                        </g>
                        <path d="M220 306Q203 352 220 396Q237 352 220 306Z" fill="currentColor" fill-opacity=".25" />
                    </svg>
                    <div class="rows">
                        <div class="seats labels" aria-hidden="true">
                            <span v-for="letter in 'ABC DEF'" :key="letter">{{ letter }}</span>
                        </div>
                        <div v-for="n in 5" :key="n" class="seats">
                            <template v-for="letter in 'ABCDEF'" :key="letter">
                                <span v-if="letter === 'D'">{{ n }}</span>
                                <button
                                    class="seat"
                                    :class="{ taken: occupied.includes(n + letter) }"
                                    :aria-label="'Seat ' + n + letter"
                                    :aria-pressed="seat === n + letter"
                                    :disabled="confirmed || occupied.includes(n + letter)"
                                    @click="seat = n + letter"
                                >
                                    <svg viewBox="0 0 36 36" aria-hidden="true">
                                        <rect
                                            x="5"
                                            y="3"
                                            width="26"
                                            height="28"
                                            rx="6"
                                            fill="currentColor"
                                            fill-opacity=".18"
                                            stroke="currentColor"
                                            stroke-width="1.5"
                                        />
                                        <path
                                            d="M3 15V26Q3 32 9 32H27Q33 32 33 26V15"
                                            stroke="currentColor"
                                            stroke-width="4"
                                            fill="none"
                                            stroke-linecap="round"
                                        />
                                        <path
                                            v-if="occupied.includes(n + letter)"
                                            d="M15 13L21 19M15 19L21 13"
                                            stroke="currentColor"
                                            stroke-width="2"
                                        />
                                        <path
                                            v-if="seat === n + letter"
                                            d="M12 16L16 20 24 12"
                                            stroke="currentColor"
                                            stroke-width="2.5"
                                            fill="none"
                                        />
                                    </svg>
                                </button>
                            </template>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <template #footer
            ><div class="row summary">
                <UITransition mode="out-in"
                    ><UITitle
                        :key="seat"
                        :title="'Seat ' + seat"
                        :description="'AF'.includes(seat[1]) ? 'Window' : 'CD'.includes(seat[1]) ? 'Aisle' : 'Middle'"
                    />
                </UITransition>
                <div class="key">
                    <span>Available</span><span class="selected">Selected</span><span class="taken">Taken</span>
                </div>
                <UIButton
                    :color="confirmed ? 'success' : 'primary'"
                    :icon="confirmed ? 'check' : undefined"
                    :label="confirmed ? 'Change seat' : 'Confirm seat'"
                    @click="confirmed = !confirmed"
                />
            </div>
        </template>
    </UICard>
</template>
<style scoped>
.flight {
    display: grid;
    grid-template-columns: 1fr 1.06fr;
    align-items: center;
    gap: 5%;
    padding: 1cqw;
}
.ticket {
    display: grid;
    gap: 24px;
}
.row,
.route,
.seats {
    display: flex;
    align-items: center;
    justify-content: space-between;
}
.route {
    font-weight: 700;
    font-size: clamp(28px, 5cqw, 52px);
    letter-spacing: -0.05em;
    text-align: center;
}
.path {
    width: 36%;
    color: var(--ui-primary);
}
small,
.seats span,
.row > span:last-child {
    display: block;
    color: var(--ui-text-muted);
    letter-spacing: 0;
    font-size: 14px;
    font-weight: 400;
}

.aircraft {
    color: var(--ui-text-muted);
}
.cabin {
    position: relative;
    max-width: 415px;
    aspect-ratio: 440/400;
    margin: auto;
    container-type: inline-size;
}
.plane {
    width: 100%;
    opacity: 0.55;
}
.rows {
    position: absolute;
    inset: 17% 29.5% 33%;
    display: grid;
    grid-template-rows: repeat(6, 1fr);
}
.seats {
    display: grid;
    grid-template-columns: repeat(3, 1fr) 1.15fr repeat(3, 1fr);
    gap: 0.55cqw;
    text-align: center;
}
.seats span {
    font-size: clamp(10px, 3.2cqw, 13px);
}
.seat {
    cursor: pointer;
    color: var(--ui-text-muted);
    min-width: 0;
}
.seat:disabled {
    cursor: default;
}
.seat svg {
    width: 100%;
}
.seat[aria-pressed='true'],
.seat:enabled:hover {
    color: var(--ui-primary);
}
.seat[aria-pressed='true'] rect {
    fill-opacity: 0.45;
}
.taken {
    color: color-mix(in srgb, var(--ui-text-muted) 40%, transparent);
}
.key {
    display: flex;
    justify-content: center;
    gap: 16px;
    font-size: 12px;
}
.key span:before {
    content: '';
    display: inline-block;
    width: 9px;
    height: 9px;
    border-radius: 3px;
    background: currentColor;
    margin-right: 6px;
}
.key .selected {
    color: var(--ui-primary);
}
.key .taken {
    color: inherit;
}
.key .taken:before {
    opacity: 0.4;
}
@media (prefers-reduced-motion: no-preference) {
    .seat {
        transition:
            transform 0.25s var(--ease-settle),
            color 0.18s;
    }
    .seat:enabled:hover {
        transform: translateY(-3px);
    }
}
@container (max-width:800px) {
    .flight {
        grid-template-columns: 1fr;
        gap: 18px;
    }
    .ticket {
        gap: 16px;
    }
}
@container (max-width:560px) {
    .summary {
        flex-wrap: wrap;
    }
    .key {
        order: 3;
        width: 100%;
        margin-top: 10px;
    }
    .cabin {
        width: 112%;
        margin-inline: -6%;
    }
}
</style>
