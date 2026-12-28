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
const occupied = ['1A', '1B', '2D', '3C', '4B', '5D']
</script>
<template>
    <UICard variant="soft">
        <div class="flight">
            <div class="ticket">
                <div class="row"><UIBadge color="neutral" :label="route[3]" /><span>Seoul · Economy</span></div>
                <UISelect
                    color="neutral"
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
                            <svg viewBox="0 -18 160 68" aria-hidden="true">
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
                <div class="row summary">
                    <div class="swap">
                        <UITransition variant="blur">
                            <UITitle
                                :key="seat + confirmed"
                                :title="(confirmed ? 'Confirmed · ' : 'Seat ') + seat"
                                :description="'AD'.includes(seat[1]) ? 'Window' : 'Aisle'"
                            />
                        </UITransition>
                    </div>
                    <UIButton
                        color="neutral"
                        :icon="confirmed ? 'check' : undefined"
                        :label="confirmed ? 'Change seat' : 'Confirm seat'"
                        @click="confirmed = !confirmed"
                    />
                </div>
            </div>
            <div class="aircraft">
                <div class="cabin">
                    <div class="rows">
                        <div class="seats labels" aria-hidden="true">
                            <span v-for="letter in 'AB CD'" :key="letter">{{ letter }}</span>
                        </div>
                        <div v-for="n in 5" :key="n" class="seats">
                            <template v-for="letter in 'ABCD'" :key="letter">
                                <span v-if="letter === 'C'">{{ n }}</span>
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
                <div class="key">
                    <span>Available</span><span class="selected">Selected</span><span class="taken">Taken</span>
                </div>
            </div>
        </div>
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
    color: var(--ui-text);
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

.swap {
    display: grid;
}
.swap > * {
    grid-area: 1/1;
}
.aircraft {
    display: grid;
    justify-items: center;
    gap: 16px;
}
.cabin {
    width: min(100%, 290px);
    position: relative;
    background: var(--ui-bg);
    border: 1px solid var(--ui-border);
    border-radius: 40px;
    padding: 12px 28px 20px;
}
.cabin::before,
.cabin::after {
    content: '';
    position: absolute;
    top: 48px;
    bottom: 20px;
    width: 4px;
    background: repeating-linear-gradient(var(--ui-border) 0 16px, transparent 16px 24px);
    border-radius: 4px;
}
.cabin::before {
    left: 9px;
}
.cabin::after {
    right: 9px;
}
.rows {
    display: grid;
    gap: 8px;
}
.seats {
    display: grid;
    grid-template-columns: repeat(2, 1fr) 1.25fr repeat(2, 1fr);
    gap: 6px;
    text-align: center;
}
.seats span {
    font-size: 12px;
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
    color: var(--ui-text);
}
.seat[aria-pressed='true'] rect {
    fill-opacity: 1;
}
.seat[aria-pressed='true'] path:last-child {
    stroke: var(--ui-text-inverted);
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
    border: 1px solid currentColor;
    margin-right: 6px;
}
.key .selected:before,
.key .taken:before {
    background: currentColor;
}
.key .selected {
    color: var(--ui-text);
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
        gap: 8px;
        width: 100%;
        margin-top: 10px;
    }
}
</style>
