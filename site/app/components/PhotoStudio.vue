<script setup>
import lake from '../media/lake.jpg'
const original = ref(false)
const editing = ref(false)
const photo = ref(lake)
const controls = reactive({ Brightness: 100, Contrast: 100, Saturation: 100 })
const image = ref()
const filter = computed(() =>
    original.value
        ? 'none'
        : `brightness(${controls.Brightness}%) contrast(${controls.Contrast}%) saturate(${controls.Saturation}%)`,
)
function replace(url) {
    if (photo.value.startsWith('blob:')) URL.revokeObjectURL(photo.value)
    photo.value = url
}
function reset() {
    original.value = false
    replace(lake)
    for (const key of Object.keys(controls)) controls[key] = 100
}
function download() {
    const canvas = document.createElement('canvas')
    const source = image.value
    canvas.width = source.naturalWidth
    canvas.height = source.naturalHeight
    const ctx = canvas.getContext('2d')
    ctx.filter = filter.value
    ctx.drawImage(source, 0, 0)
    canvas.toBlob((blob) => {
        if (!blob) return
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = 'lake.png'
        link.click()
        setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    })
}
function crop(file) {
    replace(URL.createObjectURL(file))
}
onBeforeUnmount(() => replace(lake))
</script>
<template>
    <UICard variant="soft">
        <div class="studio">
            <img ref="image" :src="original ? lake : photo" :style="{ filter }" alt="Boathouse by a mountain lake" />
            <div class="tools">
                <div class="row">
                    <UITitle title="Adjustments" /><UIButton variant="ghost" label="Reset" size="sm" @click="reset" />
                </div>
                <div v-for="(_, label) in controls" :key="label">
                    <div class="row">
                        {{ label }} <small>{{ controls[label] }}%</small>
                    </div>
                    <UISlider
                        v-model="controls[label]"
                        color="neutral"
                        :disabled="original"
                        :aria-label="label"
                        :min="0"
                        :max="200"
                    />
                </div>
                <UISwitch v-model="original" color="neutral" label="Show original" />
                <div class="row">
                    <UIButton
                        icon="crop"
                        variant="soft"
                        color="neutral"
                        :disabled="original"
                        label="Crop"
                        @click="editing = true"
                    />
                    <UIButton icon="download" label="Save PNG" @click="download" />
                </div>
            </div>
        </div>
        <UIImageEditor
            v-if="editing"
            v-model:open="editing"
            :src="photo"
            :tools="['crop', 'rotate']"
            :output="{ max: 1600 }"
            @submit="crop"
        />
    </UICard>
</template>
<style scoped>
.studio {
    display: grid;
    grid-template-columns: 1.5fr 1fr;
    align-items: center;
    gap: 5%;
    padding: 1cqw;
}
img {
    width: 100%;
    aspect-ratio: 4/3;
    object-fit: contain;
    background: var(--ui-bg);
    border: 1px solid var(--ui-border);
    border-radius: 12px;
}
.tools {
    display: grid;
    gap: 12px;
}
.row {
    justify-content: space-between;
    font-size: 14px;
    font-variant-numeric: tabular-nums;
}
small {
    color: var(--ui-text-muted);
}
@container (max-width:680px) {
    .studio {
        grid-template-columns: 1fr;
        gap: 16px;
    }
}
</style>
