<script setup>
import RecordPlayer from '../../../site/app/components/RecordPlayer.vue'
import SiteCredit from '../../../site/app/components/SiteCredit.vue'
import logo from '../../../assets/logo.svg?inline'
import logoLight from '../../../assets/logo-light.svg?inline'
import ava from './avatars/1494790108377-be9c29b29330.jpg?inline'
import jo from './avatars/1507003211169-0a1dd7228f2d.jpg?inline'
import max from './avatars/1531123897727-8f129e1688ce.jpg?inline'

const members = [
    { alt: 'Ava Lee', src: ava },
    { alt: 'Jo Wu', src: jo },
    { alt: 'Max Day', src: max },
]
const mode = useColorMode()
const light = ref(false)
const time = ref(0)
const email = ref(true)
const push = ref(false)
const curve = (n) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, n)))) / 2
const progress = computed(() => Math.round(18 + 82 * (curve(time.value / 5200) - curve((time.value - 6000) / 1400))))
const saving = computed(() => time.value >= 4200 && time.value < 5200)
const saved = computed(() => time.value >= 5200 && time.value < 7200)
onMounted(() => {
    light.value = new URLSearchParams(location.search).get('theme') === 'light'
    mode.value = light.value ? 'light' : 'dark'
    window.advance = async (ms) => {
        time.value = ms
        if (ms === 500 || ms === 5900) push.value = !push.value
        if (ms === 3200 || ms === 7000) email.value = !email.value
        if (ms === 1200 || ms === 5400) {
            const action = ms === 1200 ? 'Next track' : 'Previous track'
            document.querySelector(`[aria-label="${action}"]`).click()
        }
        await nextTick()
    }
})
</script>
<template>
    <NuxtApp>
        <main class="banner bg-default text-default">
            <header>
                <img :src="light ? logoLight : logo" width="152" alt="Iota" />
                <div>
                    <h1>UI you<br />can feel</h1>
                    <p class="text-muted">A motion-first UI library for Nuxt and Vue</p>
                </div>
                <SiteCredit />
            </header>
            <section class="examples">
                <UICard variant="soft" class="music">
                    <RecordPlayer />
                </UICard>
                <UICard variant="soft">
                    <div class="stack">
                        <UITitle title="Workspace" size="md" />
                        <div class="row">
                            <UIAvatarGroup>
                                <UIAvatar v-for="member in members" :key="member.alt" v-bind="member" size="lg" />
                            </UIAvatarGroup>
                            <UIBadge color="success" variant="soft" label="Online" />
                        </div>
                    </div>
                </UICard>
                <UICard variant="soft">
                    <div class="stack">
                        <div class="row"><UITitle title="Export" size="md" /> {{ progress }}%</div>
                        <UIProgress :model-value="progress" :color="progress === 100 ? 'success' : 'neutral'" />
                    </div>
                </UICard>
            </section>
            <section class="settings">
                <UICard variant="soft" separator>
                    <template #header>
                        <div class="row">
                            <UITitle title="Notifications" size="md" />
                            <UIBadge
                                variant="soft"
                                :label="saved ? 'Saved' : 'Personal'"
                                :color="saved ? 'success' : 'neutral'"
                            />
                        </div>
                    </template>
                    <div class="stack">
                        <UISwitch v-model="email" label="Email updates" />
                        <UISwitch v-model="push" label="Push notifications" />
                    </div>
                    <template #footer>
                        <UIButton
                            block
                            :loading="saving"
                            :icon="saved ? 'check' : undefined"
                            :label="saved ? 'Saved' : 'Save changes'"
                            :color="saved ? 'success' : 'neutral'"
                        />
                    </template>
                </UICard>
                <UICard variant="soft">
                    <div class="stack">
                        <UITitle title="Appearance" size="md" />
                        <div class="row">
                            <span class="flex items-center gap-2">
                                <UIIcon :name="light ? 'sun' : 'moon'" /> {{ light ? 'Light' : 'Dark' }} mode
                            </span>
                            <UISwitch :model-value="light" aria-label="Light mode" />
                        </div>
                    </div>
                </UICard>
            </section>
        </main>
    </NuxtApp>
</template>
<style>
html,
body {
    background: transparent !important;
}
.banner {
    width: 1400px;
    height: 490px;
    display: grid;
    grid-template-columns: 1fr 560px 296px;
    gap: 16px;
    padding: 42px;
    overflow: hidden;
    border-radius: 20px;
}
.banner > header {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 0 0 6px 12px;
}
header img {
    margin: -10px 0 0 -7px;
}
header h1 {
    font-size: 94px;
    line-height: 1.09;
    letter-spacing: -0.065em;
    font-weight: 700;
    margin-left: -5px;
}
header p {
    margin-top: 18px;
    font-size: 21px;
    letter-spacing: -0.025em;
}
header .row {
    justify-content: start;
    gap: 8px;
}
.examples,
.settings {
    display: grid;
    gap: 16px;
    grid-template-rows: 1fr 120px;
}
.examples {
    grid-template-columns: repeat(2, minmax(0, 1fr));
}
.music {
    grid-column: 1/-1;
    container-type: inline-size;
}
.music .player {
    zoom: 0.78;
    grid-template-columns: 1fr 1.06fr;
    gap: 5%;
}
.music .player .sleeve {
    width: 74%;
    margin: 0;
}
.examples > div,
.settings > div:last-child {
    display: grid;
    align-items: center;
}
.examples .stack,
.settings > :last-child .stack {
    grid-template-rows: 24px 36px;
    align-items: center;
}
.settings > :first-child {
    display: grid;
    grid-template-rows: auto 1fr auto;
}
.stack {
    display: grid;
    gap: 14px;
}
.row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-variant-numeric: tabular-nums;
}
</style>
