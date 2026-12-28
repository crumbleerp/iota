<script setup>
import lake from '../media/lake.jpg'

const editing = ref(false)
const photo = ref(lake)
const dimensions = ref('')
function measure(event) {
    const image = event.currentTarget
    dimensions.value = image.naturalWidth + ' × ' + image.naturalHeight + ' px'
}

function replace(file) {
    if (photo.value !== lake) URL.revokeObjectURL(photo.value)
    photo.value = file ? URL.createObjectURL(file) : lake
}
onBeforeUnmount(() => replace())
</script>

<template>
    <div class="studio">
        <img :src="photo" alt="Boathouse by a mountain lake" @load="measure" />
        <div class="details">
            <div>
                <h2>Mountain lake</h2>
                <p>{{ photo === lake ? 'JPEG' : 'PNG' }} · {{ dimensions }}</p>
            </div>
            <UISeparator />
            <div class="row actions">
                <UIButton color="neutral" label="Edit image" icon="crop" @click="editing = true" />
                <template v-if="photo !== lake">
                    <UIButton
                        color="neutral"
                        variant="soft"
                        icon="download"
                        label="Save PNG"
                        :href="photo"
                        download="lake.png"
                    />
                    <UIButton color="neutral" variant="ghost" label="Reset" @click="replace()" />
                </template>
            </div>
        </div>
        <UIImageEditor
            v-model:open="editing"
            :src="photo"
            name="lake"
            format="image/png"
            @submit="replace"
        />
    </div>
</template>

<style scoped>
.studio {
    display: grid;
    grid-template-columns: 1.3fr 1fr;
    align-items: center;
    gap: 5cqw;
}
img {
    width: 100%;
    aspect-ratio: 3/2;
    object-fit: contain;
    background: var(--ui-bg);
    border-radius: 12px;
}
.details {
    display: grid;
    gap: 20px;
}
h2 {
    font-size: clamp(24px, 4cqw, 36px);
    font-weight: 700;
    letter-spacing: -0.04em;
}
p {
    color: var(--ui-text-muted);
    font-size: 14px;
}
.actions {
    flex-wrap: wrap;
}
@container (max-width: 640px) {
    .studio {
        grid-template-columns: 1fr;
    }
    .details {
        gap: 12px;
    }
}
</style>
