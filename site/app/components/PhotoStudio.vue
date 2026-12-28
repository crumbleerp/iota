<script setup>
import lake from '../media/lake.jpg'

const editing = ref(false)
const photo = ref(lake)

function replace(file) {
    if (photo.value !== lake) URL.revokeObjectURL(photo.value)
    photo.value = file ? URL.createObjectURL(file) : lake
}
onBeforeUnmount(() => replace())
</script>

<template>
    <div class="studio">
        <img :class="{ original: photo === lake }" :src="photo" alt="Boathouse by a mountain lake" />
        <div class="row actions">
            <UIButton color="neutral" label="Edit image" icon="crop" @click="editing = true" />
            <UIButton color="neutral" variant="ghost" label="Reset" v-if="photo !== lake" @click="replace()" />
            <UIButton
                color="neutral"
                variant="soft"
                icon="download"
                label="Save PNG"
                :href="photo"
                download="lake.png"
                v-if="photo !== lake"
            />
        </div>
        <UIImageEditor
            v-if="editing"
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
    gap: 16px;
}
img {
    width: 100%;
    height: clamp(200px, 30cqw, 280px);
    object-fit: contain;
    background: var(--ui-bg);
    border-radius: 12px;
}
.original {
    object-fit: cover;
}
.actions {
    flex-wrap: wrap;
}
</style>
