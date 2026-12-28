<script setup lang="ts" generic="T extends Upload.Item = File, Name extends UI.Icon.Name = UI.Icon.Name">
    import { isFileAccepted, useFileUpload } from '@nuxt/ui/composables/useFileUpload'
    import { useFormField } from '@nuxt/ui/composables/useFormField'
    import { useLocale } from '@nuxt/ui/composables/useLocale'
    import { formatFileSize } from '@nuxt/ui/utils/file'
    import { createReusableTemplate } from '@vueuse/core'
    import { VisuallyHidden } from 'reka-ui'
    import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, shallowRef, toRef, watch, type VNode } from 'vue'
    import { resolveIconName } from '../../../composables/useControlIcons'
    import { useFieldValue } from '../../../composables/useFormModel'
    import global from '../../../ui.theme'
    import UIAlert from '../../element/alert/Alert.vue'
    import UIButton from '../../element/button/Button.vue'
    import UIIcon from '../../element/icon/Icon.vue'
    import UITitle from '../../element/title/Title.vue'
    import UITransition from '../../element/transition/Transition.vue'
    import recipe from './Upload.theme'
    import type { Upload } from './Upload.types'
    import type { ButtonProps } from '@nuxt/ui'

    const UIImageEditor = defineAsyncComponent(() => import('../image-editor/ImageEditor.vue'))
    defineOptions({ inheritAttrs: false })
    const props = withDefaults(defineProps<{
        as?: string
        id?: string
        name?: string
        label?: string
        description?: string
        icon?: Name | false
        variant?: 'area' | 'button'
        layout?: 'grid' | 'list'
        position?: 'inside' | 'outside'
        color?: ButtonProps['color']
        size?: ButtonProps['size']
        accept?: string
        multiple?: boolean
        disabled?: boolean
        required?: boolean
        reset?: boolean
        interactive?: boolean
        dropzone?: boolean
        highlight?: boolean
        preview?: boolean
        fileImage?: boolean
        fileEdit?: boolean
        fileIcon?: Name
        fileDelete?: boolean | Upload.Delete
        fileDeleteIcon?: Name
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
    }>(), { icon: undefined, interactive: true, dropzone: true, preview: true, fileImage: true, fileEdit: true, fileDelete: true })
    const local = defineModel<File | T | (File | T)[]>()
    const emit = defineEmits<{ change: [event: Event], reject: [files: File[]] }>()
    const slots = defineSlots<{
        default?: (scope: Upload.Actions) => VNode[]
        leading?: (scope: Upload.Actions) => VNode[]
        label?: (scope: Upload.Actions) => VNode[]
        description?: (scope: Upload.Actions) => VNode[]
        actions?: (scope: Upload.Actions) => VNode[]
        files?: (scope: Upload.Actions) => VNode[]
        'files-top'?: (scope: Upload.Actions) => VNode[]
        'files-bottom'?: (scope: Upload.Actions) => VNode[]
        file?: (scope: Upload.Entry) => VNode[]
        'file-leading'?: (scope: Upload.Entry) => VNode[]
        'file-name'?: (scope: Upload.Entry) => VNode[]
        'file-size'?: (scope: Upload.Entry) => VNode[]
        'file-trailing'?: (scope: Upload.Entry) => VNode[]
    }>()
    const { t } = useLocale()
    const { id, name, disabled, color, size, highlight, ariaAttrs, emitFormInput, emitFormChange, emitFormFocus, emitFormBlur } = useFormField<ButtonProps>(props)
    const model = useFieldValue(() => name.value, local)
    const files = computed<(File | T)[]>(() => {
        if (!model.value) return []
        return Array.isArray(model.value) ? model.value : [model.value]
    })
    const [DefineFiles, Files] = createReusableTemplate()
    const entries = shallowRef<{ file: File | T, key: symbol, index: number, open: boolean, appear: boolean }[]>([])
    const editing = shallowRef<{ key: symbol, file: File }>()
    const editorOpen = shallowRef(false)
    const urls = new Map<File, string>()
    const methods = {
        reconcile(selection: (File | T)[], appear: boolean) {
            const available = new Map<Upload.Item, symbol[]>()
            for (const entry of entries.value) {
                if (!entry.open) continue
                const keys = available.get(entry.file) ?? []
                keys.push(entry.key)
                available.set(entry.file, keys)
            }
            const next = selection.map((file, index) => {
                const key = available.get(file)?.shift() ?? Symbol(file.name)
                return { file, index, key, open: true, appear }
            })
            if (props.preview && !slots.default && !slots.files && !slots.file) {
                const retained = new Set(next.map(entry => entry.key))
                entries.value.forEach((entry, index) => {
                    if (!retained.has(entry.key)) next.splice(index, 0, { ...entry, open: false })
                })
            }
            entries.value = next
        },
        finish(key: symbol) {
            entries.value = entries.value.filter(entry => entry.key !== key)
        },
        sync(selection: Upload.Item[]) {
            if (!input.value || typeof DataTransfer === 'undefined') return
            const transfer = new DataTransfer()
            for (const file of selection) if (file instanceof File) transfer.items.add(file)
            input.value.files = transfer.files
        },
        async reset(event: Event) {
            await nextTick()
            if (event.defaultPrevented) return
            model.value = props.multiple ? [] : undefined
        },
        update(selection: (File | T)[]) {
            model.value = props.multiple ? selection : selection[0]
            methods.sync(selection)
            emit('change', new Event('change'))
            emitFormChange()
            emitFormInput()
        },
        add(incoming: File[]) {
            if (disabled.value) return
            const accepted: File[] = []
            const rejected: File[] = []
            for (const file of incoming) {
                if (isFileAccepted(file, props.accept ?? '*')) accepted.push(file)
                else rejected.push(file)
            }
            if (rejected.length) emit('reject', rejected)
            if (!accepted.length) return methods.sync(files.value)
            methods.update([...(props.multiple ? files.value : []), ...accepted])
        },
        editable(file: Upload.Item) {
            return props.fileEdit && import.meta.client && file instanceof File && file.type.startsWith('image/')
        },
        edit(file: Upload.Item, key: symbol) {
            if (disabled.value || !(file instanceof File) || !methods.editable(file)) return
            editing.value = { key, file }
            editorOpen.value = true
        },
        replace(file: File) {
            const entry = entries.value.find(item => item.open && item.key === editing.value?.key)
            if (!entry || disabled.value || !props.fileEdit || files.value[entry.index] !== editing.value?.file) return
            if (!isFileAccepted(file, props.accept ?? '*')) return emit('reject', [file])
            const selection = [...files.value]
            selection[entry.index] = file
            methods.update(selection)
        },
        removeFile(index?: number) {
            if (disabled.value || !files.value.length || (index !== undefined && !files.value[index])) return
            methods.update(index === undefined ? [] : files.value.filter((_, position) => position !== index))
            dropzoneRef.value?.querySelector('button')?.focus({ preventScroll: true })
        },
        open() {
            if (!disabled.value) open()
        },
        release(selection: Upload.Item[]) {
            for (const [file, url] of urls) {
                if (selection.includes(file)) continue
                URL.revokeObjectURL(url)
                urls.delete(file)
            }
        },
        preview(file: Upload.Item) {
            if (!props.fileImage || !import.meta.client) return
            if (!(file instanceof File)) return file.avatar
            if (!file.type.startsWith('image/')) return
            if (!urls.has(file)) urls.set(file, URL.createObjectURL(file))
            return { src: urls.get(file) }
        },
    }
    const { inputRef, dropzoneRef, isDragging, open } = useFileUpload({
        accept: toRef(() => props.accept ?? '*'), multiple: toRef(() => !!props.multiple), reset: toRef(() => !!props.reset),
        dropzone: toRef(() => props.dropzone && !disabled.value),
        onUpdate: methods.add, onReject: rejected => emit('reject', rejected),
    })
    const input = computed<HTMLInputElement | undefined>(() => inputRef.value?.$el)
    const format = computed(() => {
        const type = editing.value?.file.type
        return type === 'image/jpeg' || type === 'image/webp' ? type : 'image/png'
    })
    const button = computed<boolean>(() => props.variant === 'button' && !props.multiple)
    const inside = computed<boolean>(() => !button.value && (props.position === 'inside' || (props.multiple && props.layout !== 'list')))
    const scope = computed<Upload.Actions>(() => ({ files: model.value, open: methods.open, removeFile: methods.removeFile, isDragging: isDragging.value }))
    const styles = computed<ReturnType<typeof recipe>>(() => recipe({
        variant: button.value ? 'button' : 'area', layout: props.layout ?? (props.multiple ? 'grid' : 'list'), size: button.value ? undefined : size.value ?? 'md',
        disabled: !!disabled.value, inside: inside.value, interactive: props.interactive, dragging: isDragging.value, highlight: !!highlight.value,
        color: color.value ?? global.defaultVariants.color,
    }))
    watch([() => [...files.value], () => props.preview, inside], ([selection], previous) => {
        methods.reconcile(selection, !!previous?.length)
    }, { immediate: true })
    watch([entries, () => props.fileImage && props.preview], ([items, preview]) => {
        methods.release(preview ? items.map(entry => entry.file) : [])
    })
    watch(input, (element, _, cleanup) => {
        const form = element?.form
        if (!form) return
        form.addEventListener('reset', methods.reset)
        cleanup(() => form.removeEventListener('reset', methods.reset))
    }, { flush: 'post' })
    watch([files, input], ([selection]) => methods.sync(selection), { deep: true })
    onBeforeUnmount(() => methods.release([]))
    defineExpose({ inputRef: input, dropzoneRef, open: methods.open, removeFile: methods.removeFile })
</script>

<template>
    <DefineFiles>
        <div v-if="preview" :class="styles.list({ class: theme?.list })" aria-live="polite">
            <div data-slot="files" :class="styles.files({ class: theme?.files })" :data-filled="files.length || undefined">
                <slot v-if="files.length" name="files-top" v-bind="scope" />
                <slot v-if="$slots.files && files.length" name="files" v-bind="scope" />
                <UITransition v-else-if="$slots.file" group variant="blur">
                    <div v-for="{ file, index, key } in entries" :key="key" data-slot="file" class="min-w-0">
                        <slot name="file" v-bind="scope" :file="file" :index="index" />
                    </div>
                </UITransition>
                <template v-else v-for="{ file, index, key, open, appear } in entries" :key="key">
                    <UIAlert
                        data-slot="file" :open="open" :appear="appear" @after:leave="methods.finish(key)"
                        role="group" orientation="horizontal" color="neutral" :variant="inside ? 'soft' : 'outline'"
                        :title="file.name" :description="formatFileSize(file.size)"
                        :avatar="{ as: { img: 'img' }, icon: fileIcon ?? 'file', size: size ?? 'md', ...methods.preview(file) }"
                        :close="fileDelete && {
                            icon: fileDeleteIcon ?? 'x', 'aria-label': t('fileUpload.removeFile', { filename: file.name }),
                            ...typeof fileDelete === 'object' && fileDelete,
                            disabled: disabled || (typeof fileDelete === 'object' && fileDelete.disabled),
                        }"
                        :theme="{
                            root: styles.file({ class: theme?.file }), body: styles.body(), wrapper: styles.caption(),
                            caption: 'flex-1', actions: styles.edit(),
                            title: styles.name({ class: theme?.name }), description: styles.bytes(),
                            close: styles.trailing({ class: theme?.trailing }),
                        }"
                        @update:open="!$event && methods.removeFile(index)"
                    >
                        <template v-if="$slots['file-leading']" #leading>
                            <slot name="file-leading" v-bind="scope" :file="file" :index="index" />
                        </template>
                        <template v-if="$slots['file-name']" #title>
                            <slot name="file-name" v-bind="scope" :file="file" :index="index" />
                        </template>
                        <template v-if="$slots['file-size']" #description>
                            <slot name="file-size" v-bind="scope" :file="file" :index="index" />
                        </template>
                        <template v-if="methods.editable(file)" #actions>
                            <UIButton
                                icon="pencil" size="xs" color="neutral" variant="ghost" :disabled="disabled || !open"
                                :aria-label="t('chatPrompt.edit') + ' ' + file.name" @click.stop="methods.edit(file, key)"
                            />
                        </template>
                        <template v-if="$slots['file-trailing']" #close>
                            <slot name="file-trailing" v-bind="scope" :file="file" :index="index" />
                        </template>
                    </UIAlert>
                </template>
                <slot v-if="files.length" name="files-bottom" v-bind="scope" />
            </div>
        </div>
    </DefineFiles>
    <component :is="as ?? 'div'" :class="styles.root({ class: [theme?.root, $attrs.class] })">
        <div ref="dropzoneRef" data-slot="base" :data-dragging="isDragging || undefined" :class="styles.base({ class: theme?.base })">
            <slot v-bind="scope">
                <UIButton
                    v-if="interactive && !button" v-bind="ariaAttrs" variant="ghost" :disabled="disabled"
                    :color="color ?? global.defaultVariants.color" :theme="{ base: styles.area({ class: theme?.area }) }"
                    :aria-label="String($attrs['aria-label'] ?? label ?? 'Choose a file')"
                    @click="methods.open" @focus="emitFormFocus" @blur="emitFormBlur"
                />
                <component
                    :is="button && interactive ? UIButton : 'div'"
                    v-bind="button && interactive ? { variant: 'solid', icon: icon !== false ? icon ?? 'upload' : undefined, disabled, size, color: color ?? global.defaultVariants.color, ...ariaAttrs } : {}"
                    :class="styles.trigger({ class: theme?.trigger })"
                    @click="button && interactive && methods.open()" @focus="emitFormFocus" @blur="emitFormBlur"
                >
                    <span :class="button ? undefined : styles.wrapper({ class: theme?.wrapper })">
                        <slot name="leading" v-bind="scope">
                            <span v-if="icon !== false && !button" aria-hidden="true" data-slot="pocket" :class="styles.pocket({ class: theme?.pocket })">
                                <span :class="[styles.sheet({ class: theme?.sheet }), styles.left()]" />
                                <span :class="[styles.sheet({ class: theme?.sheet }), styles.right()]" />
                                <span :class="[styles.sheet({ class: theme?.sheet }), styles.front()]">
                                    <UIIcon :name="resolveIconName(icon ?? 'arrow-up')" size="1.375rem" />
                                </span>
                            </span>
                        </slot>
                        <UITitle inline compact :size="button ? 'inherit' : 'md'" :title="label ?? 'Choose a file'" :description="description">
                            <template v-if="$slots.label" #title><slot name="label" v-bind="scope" /></template>
                            <template v-if="$slots.description" #description><slot name="description" v-bind="scope" /></template>
                        </UITitle>
                    </span>
                </component>
                <div v-if="$slots.actions" :class="styles.actions({ class: theme?.actions })"><slot name="actions" v-bind="scope" /></div>
                <Files v-if="inside" />
            </slot>
        </div>
        <Files v-if="!inside && !$slots.default" />
        <VisuallyHidden
            :id="id" ref="inputRef" as="input" type="file" feature="fully-hidden"
            v-bind="{ ...$attrs, ...ariaAttrs, class: undefined }" :name="name" :multiple="multiple"
            :accept="accept" :disabled="disabled" :required="required && !files.length" @cancel="methods.sync(files)"
        />
    </component>
    <UIImageEditor
        v-if="editing" v-model:open="editorOpen" :src="editing.file" :format="format"
        :name="editing.file.name.replace(/\.[^.]+$/, '')" @submit="methods.replace"
        @after:leave="!editorOpen && (editing = undefined)"
    />
</template>
