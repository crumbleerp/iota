<script setup lang="ts" generic="T extends ArrayOrNested<SelectMenuItem>, VK extends GetItemKeys<T> | undefined = undefined, M extends boolean = false, Name extends UI.Icon.Name = UI.Icon.Name, C extends boolean | object = false">
    import InputMenu from '@nuxt/ui/components/InputMenu.vue'
    import SelectMenu from '@nuxt/ui/components/SelectMenu.vue'
    import { FieldGroupReset } from '@nuxt/ui/composables/useFieldGroup'
    import { useLocale } from '@nuxt/ui/composables/useLocale'
    import { getDisplayValue } from '@nuxt/ui/utils'
    import { ComboboxInput, ComboboxItemIndicator, TagsInputItemDelete } from 'reka-ui'
    import { useControlIcons } from '../../../composables/useControlIcons'
    import { useFormModel } from '../../../composables/useFormModel'
    import { useAnchorVisibility, usePopupAnchor } from '../../../composables/useMorph'
    import { prefersReducedMotion } from '../../../composables/useMotion'
    import global from '../../../ui.theme'
    import UIBadge from '../../element/badge/Badge.vue'
    import UIIcon from '../../element/icon/Icon.vue'
    import ControlContent from '../../internal/control-content/ControlContent.vue'
    import ControlExtras from '../../internal/control-content/ControlExtras.vue'
    import FieldAffix from '../../internal/field-surface/FieldAffix.vue'
    import FieldSurface from '../../internal/field-surface/FieldSurface.vue'
    import UIMenu from '../../navigation/menu/Menu.vue'
    import UIField from '../field/Field.vue'
    import { createSearch } from './Select.utils'
    import type { Control } from '../../internal/control-content/ControlContent.types'
    import type { Menu } from '../../navigation/menu/Menu.types'
    import type { ArrayOrNested, GetItemKeys, InputMenuProps, InputMenuSlots, ModelModifiers, SelectMenuEmits, SelectMenuItem, SelectMenuProps, SelectMenuSlots } from '@nuxt/ui'
    import type { Component } from 'vue'

    defineOptions({ inheritAttrs: false })
    const props = withDefaults(defineProps<Control.Icons<Name> & Control.Accessories & Control.Affixes & {
        items: T
        name?: string
        color?: SelectMenuProps['color']
        size?: SelectMenuProps['size']
        editable?: boolean
        create?: boolean
        onCreate?: (term: string) => void
        defaultOpen?: boolean
        content?: SelectMenuProps['content']
        clear?: C & (boolean | object)
        search?: boolean | Omit<Exclude<SelectMenuProps['searchInput'], boolean | undefined>, 'type' | 'icon' | 'avatar' | 'leadingIcon' | 'trailingIcon' | 'loadingIcon'>
        mode?: InputMenuProps['mode']
        filterFields?: string[]
        ignoreFilter?: boolean
        descriptionKey?: GetItemKeys<T>
        labelKey?: GetItemKeys<T>
        valueKey?: VK
        multiple?: M
        loading?: boolean
        leading?: boolean
        trailing?: SelectMenuProps['trailing']
        selectedIcon?: Name
        clearIcon?: Name
        deleteIcon?: Name
        theme?: SelectMenuProps['ui'] & InputMenuProps['ui']
    } & /* @vue-ignore */ Omit<SelectMenuProps<T, VK, M, ModelModifiers, C>, 'createItem' | 'clear' | 'ui' | 'items' | 'searchInput' | 'icon' | 'avatar' | 'leadingIcon' | 'trailingIcon' | 'loadingIcon' | 'selectedIcon' | 'clearIcon'> & /* @vue-ignore */ {
        'aria-label'?: string
        'onUpdate:modelValue'?: (value: SelectMenuEmits<T, VK, M, ModelModifiers, C>['update:modelValue'][0]) => void
        openOnFocus?: boolean
        openOnClick?: boolean
        onChange?: (event: Event) => void
        onBlur?: (event: FocusEvent) => void
        onFocus?: (event: FocusEvent) => void
    }>(), { color: global.defaultVariants.color, search: true, create: false, trailing: undefined })

    const slots = defineSlots<SelectMenuSlots<T, VK, M> & InputMenuSlots<T, VK, M>>()
    const binding = useFormModel(() => props.name)
    const { t } = useLocale()
    const open = defineModel<boolean>('open', { default: options => !!options.defaultOpen })
    const menu = useTemplateRef<{ settle: () => Promise<void> }>('menu')
    const term = defineModel<string>('searchTerm', { default: '' })
    const { icons, loadingIcon: spinner, play } = useControlIcons<Name>(props)
    const control = useTemplateRef<{ triggerRef?: HTMLButtonElement, inputRef?: HTMLInputElement, viewportRef?: HTMLElement }>('control')

    const components: Record<string, Component> = { select: SelectMenu, input: InputMenu }
    const state = ref<{ side?: 'top' | 'bottom', created?: string[] }>({})
    let revision = 0
    let changed = -1

    const methods = {
        clearKey(event: KeyboardEvent) {
            if (event.key !== 'Enter' && event.key !== ' ') return
            event.preventDefault()
            event.stopPropagation()
            if (event.currentTarget instanceof HTMLElement) event.currentTarget.click()
            const trigger = control.value?.inputRef ?? control.value?.triggerRef
            trigger?.focus()
        },
        remember(value: unknown) {
            if (!local.value) return
            const name = Array.isArray(value) ? value.at(-1) : value
            if (typeof name !== 'string' || !name || options.value.flat().includes(name)) return
            state.value.created = [...state.value.created ?? [], name]
        },
        change() {
            changed = revision
        },
        async toggle(value: boolean) {
            const request = ++revision
            if (!value && !props.multiple && !prefersReducedMotion()) {
                // Combobox requests closure before committing the selected value.
                await nextTick()
                if (changed === request) {
                    await new Promise(requestAnimationFrame)
                    if (request !== revision) return
                    await menu.value?.settle()
                }
            }
            if (request === revision) open.value = value
        },
        resolveIcon(name: UI.Icon.Name) {
            return name.includes(':') ? name : `vadivam:${name}`
        },
        resolveLabel(value: unknown) {
            const items: (SelectMenuItem | Record<string, unknown>)[] = options.value.flat()
            const values = Array.isArray(value) ? value : [value]
            return values.map(item => getDisplayValue(items, item, { labelKey: String(props.labelKey ?? 'label'), valueKey: props.valueKey?.toString() })).filter(value => value !== undefined && value !== null && value !== '').join(', ')
        },
        resolveItem(item: SelectMenuItem): Menu.Item {
            if (item && typeof item === 'object') return item as Menu.Item
            return { label: String(item) }
        },
    }

    const local = computed<boolean>(() => props.create && !props.onCreate && !props.valueKey && !props.ignoreFilter
        && props.mode !== 'autocomplete' && !!(props.search || props.editable) && props.items.every(item => typeof item === 'string'))
    const options = computed<SelectMenuItem[] | SelectMenuItem[][]>(() => {
        if (!local.value || !state.value.created) return props.items
        return [...props.items as string[], ...state.value.created.filter(item => !(props.items as string[]).includes(item))]
    })
    const index = computed<ReturnType<typeof createSearch>>(() => createSearch(options.value, props.filterFields ?? [props.labelKey ?? 'label']))
    const matches = computed<SelectMenuItem[] | SelectMenuItem[][]>(() =>
        !props.ignoreFilter && (props.search !== false || props.editable) && term.value?.trim() ? index.value(term.value.trim()) : options.value)
    const candidate = computed<string | undefined>(() => {
        if (!local.value || props.loading || !term.value?.trim()) return
        const name = term.value.trim()
        if (options.value.every(item => typeof item === 'string' && item.toLowerCase() !== name.toLowerCase())) return name
    })
    const results = computed<SelectMenuItem[] | SelectMenuItem[][]>(() => {
        if (!candidate.value) return matches.value
        return [...matches.value.flat(), candidate.value]
    })
    useAnchorVisibility(() => open.value
        ? props.content?.reference ?? control.value?.triggerRef ?? control.value?.inputRef
        : undefined, () => methods.toggle(false))
    usePopupAnchor(() => control.value?.viewportRef, () => results.value)
    watch(matches, () => {
        const side = control.value?.viewportRef?.closest('[data-side]')?.getAttribute('data-side')
        if (open.value && (side === 'top' || side === 'bottom')) state.value.side = side
    })
    watch(open, () => {
        revision++
        state.value.side = undefined
    }, { flush: 'sync' })
    onScopeDispose(() => revision++)

    defineExpose({
        viewportRef: computed<HTMLElement | undefined>(() => control.value?.viewportRef),
        triggerRef: computed<HTMLButtonElement | undefined>(() => control.value?.triggerRef),
        inputRef: computed<HTMLInputElement | undefined>(() => control.value?.inputRef),
    })
</script>

<template>
    <UIMenu ref="menu" :listbox="control?.viewportRef" :multiple="multiple" orientation="vertical" as="div">
        <template #listbox="{ ui: styles, highlight, entry }">
            <component
                :is="editable ? components.input : components.select"
                ref="control"
                v-model:search-term="term"
                v-bind="{ ...(editable ? { as: FieldSurface, openOnClick: true, mode } : { searchInput: false }), ...binding, ...$attrs }"
                :name="name" :size="size" :color="color"
                :open="open"
                @update:open="methods.toggle"
                @change="methods.change"
                @highlight="highlight"
                :content="{
                    hideWhenDetached: true,
                    ...(editable && { reference: control?.inputRef?.closest('.field-edge') ?? undefined }),
                    ...content,
                    side: state.side ?? content?.side,
                }"
                :clear="clear && { role: 'button', tabindex: 0, 'aria-label': t('chatPrompt.remove'), onKeydown: methods.clearKey, ...typeof clear === 'object' && clear }"
                :items="results"
                :create-item="create && onCreate && term?.trim() && !loading ? 'always' : false"
                @create="onCreate?.($event.trim())"
                @update:model-value="methods.remember"
                :value-key="valueKey"
                :label-key="labelKey"
                :description-key="descriptionKey"
                :multiple="multiple"
                :loading="editable && loading"
                :trailing="editable || !!clear"
                :disabled="loading || $attrs.disabled"
                :aria-busy="loading || undefined"
                :clear-icon="methods.resolveIcon(clearIcon ?? 'x')"
                :trailing-icon="methods.resolveIcon('chevron-down')"
                :ui="{ ...theme, content: ['select-popup max-h-(--select-height)', theme?.content], base: editable ? theme?.base : ['p-0 gap-0', theme?.base], viewport: styles.viewport({ class: ['rounded-b-lg divide-y-0', theme?.viewport] }), group: styles.group({ class: ['[&+.menu-group]:border-t [&+.menu-group]:border-default', theme?.group] }) }"
                ignore-filter
                @focus="play(control?.triggerRef ?? control?.inputRef?.parentElement)"
            >
                <template v-for="slot in Object.keys(slots).filter(key => !(editable ? ['default', 'leading'] : ['default', 'leading', 'trailing']).includes(key) && !['content-top', 'tags-item-text', 'tags-item-delete', 'item', 'create-item-label'].includes(key)) as (keyof typeof slots)[]" #[slot]="scope">
                    <slot :name="slot" v-bind="scope ?? {}" />
                </template>
                <template v-if="!editable" #default="scope">
                    <FieldSurface
                        trigger :size="size" :avatar="avatar" :chip="chip" :kbds="kbds" :badge="badge"
                        :icon="icon" :leading-icon="leadingIcon" :trailing-icon="trailingIcon"
                        :leading="leading" :trailing="trailing" :loading="loading" :loading-icon="loadingIcon"
                    >
                        <template v-if="$slots.leading" #leading><slot name="leading" v-bind="scope" /></template>
                        <FieldAffix side="prefix" :text="prefix" />
                        <slot v-bind="scope">
                            <template v-for="label in [methods.resolveLabel(scope.modelValue)]" :key="label">
                                <span v-if="label" data-slot="value" :class="scope.ui.value({ class: theme?.value })">{{ label }}</span>
                                <span v-else data-slot="placeholder" :class="scope.ui.placeholder({ class: theme?.placeholder })">{{ $attrs.placeholder ?? '\u00a0' }}</span>
                            </template>
                        </slot>
                        <FieldAffix side="suffix" :text="suffix" />
                        <template v-if="$slots.trailing || (!clear && !icons.trailing.length)" #trailing>
                            <slot name="trailing" v-bind="scope">
                                <UIIcon name="chevron-down" size="1em" :class="scope.ui.trailingIcon({ class: ['ms-auto', scope.open && 'rotate-180'] })" />
                            </slot>
                        </template>
                    </FieldSurface>
                </template>
                <template v-if="editable && (suffix || $slots.default)" #default="scope">
                    <slot v-bind="scope" />
                    <FieldAffix side="suffix" :text="suffix" />
                </template>
                <template v-if="editable && (prefix || $slots.leading || avatar || chip || icons.leading.length || (loading && !trailing))" #leading="scope">
                    <slot name="leading" v-bind="scope">
                        <ControlContent embedded :items="icons.leading" :avatar="avatar" :chip="chip" :loading="loading && !trailing" :spinner="spinner" :icon-class="scope.ui.leadingIcon()" />
                    </slot>
                    <FieldAffix side="prefix" :text="prefix" />
                </template>
                <template v-if="editable && !$slots.trailing && (clear === undefined || clear === false)" #trailing="scope">
                    <ControlExtras :kbds="kbds" :badge="badge" />
                    <ControlContent
                        embedded :items="icons.trailing.length ? icons.trailing : [{ name: 'chevron-down' }]"
                        :loading="loading && trailing" :spinner="spinner"
                        :icon-class="scope.ui.trailingIcon({ class: scope.open && !icons.trailing.length && 'rotate-180' })"
                    />
                </template>
                <template #content-top>
                    <slot name="content-top" />
                    <div v-if="!editable && search" :class="styles.input()">
                        <ComboboxInput v-model="term" :display-value="() => term" as-child>
                            <UIField
                                data-slot="input" :color="color" autocomplete="off" size="sm"
                                :aria-label="t('selectMenu.search')" :placeholder="t('selectMenu.search')"
                                v-bind="typeof search === 'object' ? search : {}"
                                type="search" @change.stop
                            />
                        </ComboboxInput>
                    </div>
                </template>
                <template #create-item-label="{ item }">
                    <component :is="entry" :active-color="color" as="span" option :styles="styles" :item="{ icon: 'plus' }">
                        <template #label>
                            <slot name="create-item-label" :item="item">{{ t('selectMenu.create', { label: item.trim() }) }}</slot>
                        </template>
                    </component>
                </template>
                <template #item="scope">
                    <component :is="entry" :active-color="color" v-if="candidate && scope.item === candidate" as="span" option :styles="styles" :item="{ icon: 'plus' }">
                        <template #label>
                            <slot name="create-item-label" :item="candidate">{{ t('selectMenu.create', { label: candidate }) }}</slot>
                        </template>
                    </component>
                    <slot v-else name="item" v-bind="scope">
                        <component :is="entry" :active-color="color" option
                                   as="span" :item="methods.resolveItem(scope.item)" :styles="styles"
                                   :label-key="labelKey" :description-key="descriptionKey"
                        >
                            <template v-if="slots['item-leading']" #leading><slot name="item-leading" v-bind="scope" /></template>
                            <template v-if="slots['item-label']" #label><slot name="item-label" v-bind="scope" /></template>
                            <template v-if="slots['item-description']" #description><slot name="item-description" v-bind="scope" /></template>
                            <template v-if="selectedIcon || slots['item-trailing']" #trailing>
                                <slot name="item-trailing" v-bind="scope" />
                                <ComboboxItemIndicator v-if="selectedIcon && (!editable || mode !== 'autocomplete')" as-child>
                                    <UIIcon :name="selectedIcon" size="1em" />
                                </ComboboxItemIndicator>
                            </template>
                        </component>
                    </slot>
                </template>
                <template #tags-item-text="scope">
                    <FieldGroupReset>
                        <UIBadge size="xs" color="neutral" variant="soft">
                            <slot name="tags-item-text" v-bind="scope">{{ methods.resolveLabel(scope.item) }}</slot>
                            <template #trailing>
                                <TagsInputItemDelete as-child>
                                    <slot name="tags-item-delete" v-bind="scope">
                                        <UIIcon compact :name="deleteIcon ?? 'x'" size="1em" :label="t('chatPrompt.remove') + ' ' + methods.resolveLabel(scope.item)" />
                                    </slot>
                                </TagsInputItemDelete>
                            </template>
                        </UIBadge>
                    </FieldGroupReset>
                </template>
            </component>
        </template>
    </UIMenu>
</template>
