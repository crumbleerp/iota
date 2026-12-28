<script setup>
import lake from '../media/lake.jpg'

const editing = ref(false)
const photo = ref(lake)
const filename = computed(() => (photo.value === lake ? 'lake.jpg' : 'lake.png'))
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
        <UIPreview :src="photo" :title="filename" alt="Boathouse by a mountain lake">
            <img
                :src="photo"
                alt="Boathouse by a mountain lake"
                class="w-full rounded-lg"
                :class="photo === lake ? 'object-cover object-[center_72%]' : 'object-contain bg-default'"
                @load="measure"
            />
        </UIPreview>
        <div class="row details">
            <UITitle as="h2" size="sm" compact :title="filename" :description="dimensions" />
            <div class="row actions">
                <template v-if="photo !== lake">
                    <UIButton size="sm" color="neutral" variant="ghost" label="Reset" @click="replace()" />
                    <UIButton
                        size="sm"
                        color="neutral"
                        variant="soft"
                        icon="download"
                        label="Save PNG"
                        :href="photo"
                        :download="filename"
                    />
                </template>
                <UIButton size="sm" color="neutral" label="Edit image" icon="crop" @click="editing = true" />
            </div>
        </div>
        <UIImageEditor v-model:open="editing" :src="photo" name="lake" format="image/png" @submit="replace" />
    </div>
</template>

<style scoped>
.studio {
    display: grid;
    gap: 16px;
    min-width: 0;
}
img {
    height: clamp(180px, 32cqw, 300px);
}
.details {
    justify-content: space-between;
}
.details,
.actions {
    flex-wrap: wrap;
}
</style>
