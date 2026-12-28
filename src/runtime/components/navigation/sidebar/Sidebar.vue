<script setup lang="ts">
    import { createReusableTemplate, useElementSize, useStorage } from '@vueuse/core'
    import UIUser from '../../data/user/User.vue'
    import UIButton from '../../element/button/Button.vue'
    import UISeparator from '../../element/separator/Separator.vue'
    import UITitle from '../../element/title/Title.vue'
    import UITransition from '../../element/transition/Transition.vue'
    import UIDrawer from '../../overlay/drawer/Drawer.vue'
    import UITooltip from '../../overlay/tooltip/Tooltip.vue'
    import UIMenu from '../menu/Menu.vue'
    import { SIDEBAR_ICONS, SIDEBAR_SIZE } from './Sidebar.const'
    import recipe from './Sidebar.theme'
    import { sidebarLimit } from './Sidebar.utils'
    import type { User } from '../../data/user/User.types'
    import type { Menu } from '../menu/Menu.types'
    import type { Slot } from 'vue'

    const props = withDefaults(defineProps<{
        variant?: 'sidebar' | 'floating' | 'mobile'
        mobileMode?: 'drawer' | 'inline'
        side?: 'left' | 'right'
        inset?: boolean
        title?: string
        description?: string
        user?: User.Props
        items?: Menu.Props['items']
        menu?: Omit<Menu.Props, 'items' | 'orientation' | 'collapsed'>
        breakpoint?: number
        resizable?: boolean
        minWidth?: number
        maxWidth?: number
        storageKey?: string
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
    }>(), {
        variant: 'sidebar', side: 'left', breakpoint: SIDEBAR_SIZE.breakpoint,
        minWidth: SIDEBAR_SIZE.min, maxWidth: SIDEBAR_SIZE.max,
    })
    const open = defineModel<boolean>('open', { default: false })
    const collapsed = defineModel<boolean>('collapsed', { default: false })
    const width = defineModel<number>('width', { default: SIDEBAR_SIZE.width })
    const selected = defineModel<string>('selected')
    const expanded = defineModel<string | string[]>('expanded')
    defineSlots<{
        header?: Slot
        body?: Slot<{ collapsed: boolean, mobile: boolean, close: () => void }>
        footer?: Slot<{ collapsed: boolean }>
        toolbar?: Slot
        default?: Slot
    }>()

    const [DefinePanel, Panel] = createReusableTemplate()
    const root = useTemplateRef<HTMLElement>('root')
    const { width: available } = useElementSize(root)
    const saved = props.storageKey ? useStorage(props.storageKey, { width: width.value, collapsed: collapsed.value }, undefined, { initOnMounted: true }) : undefined
    const ready = ref(false)
    let frame: number
    onMounted(() => {
        frame = requestAnimationFrame(() => {
            frame = requestAnimationFrame(() => { ready.value = true })
        })
    })
    onBeforeUnmount(() => cancelAnimationFrame(frame))
    const state = ref<{ drag?: { x: number, width: number } }>({})
    const methods = {
        close() {
            open.value = false
        },
        select(value?: string) {
            selected.value = value
            if (mobile.value) methods.close()
        },
        clamp(value: number) {
            return Math.max(props.minWidth, Math.min(limit.value, value))
        },
        start(event: PointerEvent) {
            if (!event.isPrimary || event.button !== 0 || !(event.currentTarget instanceof HTMLElement)) return
            event.currentTarget.setPointerCapture(event.pointerId)
            state.value.drag = { x: event.clientX, width: size.value }
        },
        resize(event: PointerEvent) {
            const drag = state.value.drag
            if (!drag || !event.isPrimary) return
            width.value = methods.clamp(drag.width + (event.clientX - drag.x) * direction.value)
        },
        step(event: KeyboardEvent) {
            const delta = SIDEBAR_SIZE.step * direction.value
            const sizes: Record<string, number> = { ArrowLeft: size.value - delta, ArrowRight: size.value + delta, Home: props.minWidth, End: limit.value }
            if (!(event.key in sizes)) return
            event.preventDefault()
            width.value = methods.clamp(sizes[event.key]!)
        },
    }
    const direction = computed<number>(() => props.side === 'left' ? 1 : -1)
    const mobile = computed<boolean>(() => props.variant === 'mobile' || (available.value > 0 && available.value < props.breakpoint))
    const inline = computed(() => mobile.value && props.mobileMode === 'inline')
    const navigationId = useId()
    function closeInline() {
        if (!inline.value || !open.value) return
        methods.close()
        root.value?.querySelector<HTMLElement>(`[aria-controls="${navigationId}"]`)?.focus()
    }
    const narrow = computed<boolean>(() => !mobile.value && collapsed.value)
    const limit = computed<number>(() => sidebarLimit(available.value, props.minWidth, props.maxWidth))
    const size = computed<number>(() => narrow.value ? SIDEBAR_SIZE.rail : methods.clamp(width.value))
    const icon = computed<UI.Icon.Item<'panel-left' | 'panel-right'>>(() => ({
        name: SIDEBAR_ICONS[props.side], state: narrow.value || (mobile.value && !open.value) ? 'narrow' : 'wide',
    }))
    const ui = computed<ReturnType<typeof recipe>>(() => recipe({
        inline: inline.value, right: props.side === 'right', inset: props.inset, floating: props.variant === 'floating',
        collapsed: narrow.value, resizing: !!state.value.drag, ready: ready.value,
    }))

    if (saved) {
        onMounted(() => {
            if (Number.isFinite(saved.value.width)) width.value = saved.value.width
            if (typeof saved.value.collapsed === 'boolean') collapsed.value = saved.value.collapsed
        })
        watch([width, collapsed], () => { saved.value = { width: width.value, collapsed: collapsed.value } })
    }
    watch(mobile, () => {
        state.value.drag = undefined
        methods.close()
    })
</script>

<template>
    <div ref="root" data-slot="sidebar" :class="ui.root({ class: theme?.root })">
        <DefinePanel>
            <div v-if="!inline && (!mobile || title || description || $slots.header)" data-slot="header" :class="ui.header({ class: theme?.header })">
                <div class="min-w-0 flex-1 overflow-hidden" :inert="narrow">
                    <div :class="ui.caption({ class: theme?.caption })">
                        <slot name="header"><UITitle :title="title" :description="description" size="sm" compact /></slot>
                    </div>
                </div>
                <UIButton
                    v-if="!mobile" :icon="icon" square size="sm" color="neutral" variant="ghost"
                    :aria-expanded="!narrow" :aria-label="narrow ? 'Expand sidebar' : 'Collapse sidebar'"
                    @click="collapsed = !collapsed"
                />
            </div>
            <div data-slot="body" :class="ui.body({ class: theme?.body })">
                <slot name="body" :collapsed="narrow" :mobile="mobile" :close="methods.close">
                    <UIMenu
                        v-if="items" v-model="expanded" :selected="selected" :items="items"
                        variant="soft" tooltip popover v-bind="menu" orientation="vertical"
                        :collapsed="narrow" @update:selected="methods.select" @close="mobile && methods.close()"
                    />
                </slot>
            </div>
            <template v-if="$slots.footer || user">
                <UISeparator decorative />
                <div data-slot="footer" :class="ui.footer({ class: theme?.footer })">
                    <slot name="footer" :collapsed="narrow">
                        <UITooltip v-if="user" :text="user.name" :disabled="!narrow" :location="side === 'left' ? 'right' : 'left'">
                            <div class="flex min-w-0 max-w-full items-center" :tabindex="narrow && !user.to && !user.href && !user.onClick ? 0 : undefined">
                                <UIUser v-bind="user" :theme="{ ...user.theme, wrapper: ui.caption({ class: user.theme?.wrapper }) }" />
                            </div>
                        </UITooltip>
                    </slot>
                </div>
            </template>
        </DefinePanel>
        <aside
            v-if="!mobile" :aria-label="title || 'Sidebar'" :style="{ width: size + 'px' }"
            :class="ui.panel({ class: theme?.panel })"
        >
            <Panel />
            <div
                v-if="resizable && !narrow" role="separator" aria-orientation="vertical" aria-label="Sidebar width"
                tabindex="0" :aria-valuemin="minWidth" :aria-valuemax="limit" :aria-valuenow="size"
                :class="ui.resize({ class: theme?.resize })"
                @pointerdown="methods.start" @pointermove="methods.resize" @lostpointercapture="state.drag = undefined" @keydown="methods.step"
            >
                <span class="h-12 w-1 rounded-full bg-current" />
            </div>
        </aside>
        <UISeparator v-if="!mobile && !inset && variant === 'sidebar'" decorative orientation="vertical" />
        <div data-slot="workspace" :class="ui.content({ class: theme?.content })">
            <div v-if="mobile || $slots.toolbar" :class="ui.toolbar({ class: theme?.toolbar })">
                <UIButton
                    v-if="inline" :icon="icon" square size="sm" color="neutral" variant="ghost"
                    :aria-controls="navigationId" :aria-expanded="open" :aria-label="open ? 'Close sidebar' : 'Open sidebar'"
                    @click="open = !open" @keydown.esc="closeInline"
                />
                <UIDrawer
                    v-else-if="mobile" v-model:open="open" :inset="variant === 'floating'" :direction="side" :title="title || 'Navigation'"
                    :theme="{ content: 'w-80 max-w-11/12', container: 'h-full p-0', body: 'flex min-h-0 flex-col' }"
                >
                    <UIButton :icon="icon" square size="sm" color="neutral" variant="ghost" aria-label="Open sidebar" />
                    <template #content><Panel /></template>
                </UIDrawer>
                <slot name="toolbar" />
            </div>
            <UITransition>
                <aside
                    v-if="inline && open" :id="navigationId" :aria-label="title || 'Navigation'"
                    class="col-start-1 row-start-2 flex min-h-0 flex-col" @keydown.esc="closeInline"
                >
                    <Panel />
                </aside>
            </UITransition>
            <UITransition>
                <div v-show="!inline || !open" data-slot="page" :class="ui.page({ class: theme?.page })"><slot /></div>
            </UITransition>
        </div>
    </div>
</template>
