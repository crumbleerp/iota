<script setup lang="ts" generic="R extends boolean = false, M extends boolean = false, Name extends UI.Icon.Name = UI.Icon.Name">
    import { getLocalTimeZone, today, type DateValue } from '@internationalized/date'
    import { useLocale } from '@nuxt/ui/composables/useLocale'
    import { getWeekNumber } from 'reka-ui/date'
    import { Calendar, RangeCalendar, MonthPicker, MonthRangePicker, YearPicker, YearRangePicker } from 'reka-ui/namespaced'
    import { useDateLocale } from '../../../composables/useDateLocale'
    import { useFieldValue } from '../../../composables/useFormModel'
    import { useIndicator } from '../../../composables/useIndicator'
    import { useMotion } from '../../../composables/useMotion'
    import global from '../../../ui.theme'
    import UIButton from '../../element/button/Button.vue'
    import UITransition from '../../element/transition/Transition.vue'
    import Indicator from '../../internal/indicator/Indicator.vue'
    import { CALENDAR_SIZES, CALENDAR_VIEWS } from './Calendar.const'
    import recipe from './Calendar.theme'
    import type { CalendarEmits, CalendarProps, CalendarSlots, CalendarView } from '@nuxt/ui'
    import type { Component } from 'vue'

    defineOptions({ inheritAttrs: false })
    const props = withDefaults(defineProps<{
        name?: string
        type?: CalendarProps['type']
        size?: CalendarProps['size']
        color?: CalendarProps['color']
        variant?: CalendarProps['variant']
        range?: R & boolean
        multiple?: M & boolean
        defaultValue?: CalendarProps<R, M>['defaultValue']
        defaultPlaceholder?: DateValue
        locale?: string
        disabled?: boolean
        fixedWeeks?: boolean
        weekNumbers?: boolean
        monthControls?: boolean
        yearControls?: boolean
        viewControl?: boolean | CalendarProps['prevMonth']
        prevMonth?: CalendarProps['prevMonth']
        nextMonth?: CalendarProps['nextMonth']
        prevYear?: CalendarProps['prevYear']
        nextYear?: CalendarProps['nextYear']
        prevMonthIcon?: Name
        nextMonthIcon?: Name
        prevYearIcon?: Name
        nextYearIcon?: Name
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
    } & /* @vue-ignore */ Omit<CalendarProps<R, M>, 'ui' | 'modelValue' | 'placeholder' | 'prevMonthIcon' | 'nextMonthIcon' | 'prevYearIcon' | 'nextYearIcon'>>(), {
        size: 'md', type: 'date', variant: 'solid', color: global.defaultVariants.color, monthControls: true, yearControls: true, fixedWeeks: true, viewControl: true,
    })
    const emit = defineEmits<{
        'update:startValue': CalendarEmits['update:startValue']
        'update:validModelValue': CalendarEmits['update:validModelValue']
    }>()
    const local = defineModel<CalendarProps<R, M>['modelValue']>()
    const model = useFieldValue(() => props.name, local)
    const placeholder = defineModel<DateValue>('placeholder')
    defineSlots<CalendarSlots>()
    const { dir, t } = useLocale()
    const language = useDateLocale()
    const motion = useMotion()
    const hover = useIndicator()
    const active = useIndicator()
    const root = useTemplateRef<HTMLElement>('root')
    const sheet = useTemplateRef<HTMLElement>('sheet')
    const drop = useTemplateRef<InstanceType<typeof Indicator>>('drop')
    const selection = useTemplateRef<InstanceType<typeof Indicator>>('selection')
    const state = ref<{ view?: CalendarView, edited?: boolean }>({})

    const methods = {
        // Reka owns both the tentative range and the committed selection.
        alignRange(sheet: HTMLElement) {
            const anchor = sheet.querySelector('[data-selection-start]')?.getBoundingClientRect()
            const spanning = sheet.querySelectorAll('[data-slot="cellTrigger"]:is([data-selected], [data-highlighted])').length > 1
            for (const line of sheet.querySelectorAll<HTMLElement>('[data-slot="range"]')) {
                const row = line.closest('tr')
                if (!row) continue
                const bounds = row.getBoundingClientRect()
                if (!bounds.width) continue
                const cells = row.querySelectorAll('[data-slot="cellTrigger"]:is([data-selected], [data-highlighted])')
                const first = cells[0]?.getBoundingClientRect()
                const last = cells[cells.length - 1]?.getBoundingClientRect()
                if (!spanning || !first || !last) {
                    if (!line.hasAttribute('data-filled')) continue
                    const current = line.getBoundingClientRect()
                    const opacity = getComputedStyle(line).opacity
                    line.getAnimations().forEach(animation => animation.cancel())
                    line.removeAttribute('data-filled')
                    motion.animate(line, [
                        { left: `${current.left - bounds.left}px`, width: `${current.width}px`, opacity, scale: 1 },
                        { left: `${current.left - bounds.left}px`, width: `${current.width}px`, opacity: 0, scale: 0 },
                    ])
                    continue
                }
                const left = Math.min(first.left, last.left) - bounds.left
                const width = Math.max(first.right, last.right) - bounds.left - left
                const start = anchor && bounds.bottom < anchor.top ? last : first
                methods.fillRange(line, left, width, start.left - bounds.left, start.width)
            }
        },
        fillRange(line: HTMLElement, left: number, width: number, start: number, size: number) {
            const end = { left: `${left}px`, width: `${width}px` }
            if (line.hasAttribute('data-filled') && line.style.left === end.left && line.style.width === end.width) return
            const style = getComputedStyle(line)
            const from = line.hasAttribute('data-filled')
                ? { left: style.left, width: style.width, opacity: style.opacity, scale: 1 }
                : { left: `${start}px`, width: `${size}px`, opacity: 0, scale: 0.6 }
            line.getAnimations().forEach(animation => animation.cancel())
            line.setAttribute('data-filled', '')
            Object.assign(line.style, end)
            motion.animate(line, [from, { ...end, opacity: getComputedStyle(line).opacity, scale: 1 }])
        },
        resolveDate(value: CalendarProps<boolean, boolean>['modelValue']) {
            if (Array.isArray(value)) return value[0]
            if (value && 'start' in value) return value.start ?? value.end
            return value
        },
        deactivate(element: Element) {
            element.setAttribute('inert', '')
        },
        async changeView(next: CalendarView) {
            const focused = root.value?.contains(document.activeElement)
            hover.hide(drop.value?.surface ?? null, true)
            state.value.view = next
            await nextTick()
            if (focused) root.value?.querySelector<HTMLElement>('[data-slot="panel"]:not(.blur-leave-active) [data-slot="heading"] button')?.focus()
        },
        cycle() {
            const next = CALENDAR_VIEWS[CALENDAR_VIEWS.indexOf(view.value) + 1]
            return methods.changeView(next ?? minimum.value)
        },
        show(date: DateValue) {
            hover.hide(drop.value?.surface ?? null, true)
            placeholder.value = date
        },
        select(date: CalendarProps<R, M>['modelValue']) {
            if (view.value !== minimum.value) {
                const page = methods.resolveDate(date)
                if (page) placeholder.value = page
                return methods.changeView(view.value === 'year' ? 'month' : 'day')
            }
            state.value.edited = true
            model.value = date
        },
        previous(date: DateValue) {
            return date.subtract({ years: 1 })
        },
        next(date: DateValue) {
            return date.add({ years: 1 })
        },
        follow(event: Event) {
            const target = event.currentTarget
            if (!(target instanceof HTMLElement)) return
            if (target.matches(':disabled, [data-disabled], [data-unavailable]')) return hover.hide(drop.value?.surface ?? null)
            if (event instanceof PointerEvent && event.pointerType === 'touch') return
            if (event.type === 'focus' && !target.matches(':focus-visible')) return
            hover.follow(drop.value?.surface ?? null, target, true, event)
        },
    }

    const minimum = computed<CalendarView>(() => props.type === 'date' ? 'day' : props.type)
    const view = computed<CalendarView>(() => state.value.view ?? minimum.value)
    const range = computed<boolean>(() => !!props.range && view.value === minimum.value)
    const single = computed<boolean>(() => view.value !== minimum.value || (!range.value && !props.multiple))
    const value = computed<CalendarProps<boolean, boolean>['modelValue']>(() => state.value.edited ? model.value : model.value ?? props.defaultValue)
    const page = computed<DateValue>(() => placeholder.value ?? methods.resolveDate(value.value) ?? props.defaultPlaceholder ?? today(getLocalTimeZone()))
    const size = computed<keyof typeof CALENDAR_SIZES>(() => CALENDAR_SIZES[props.size])
    const Picker = computed<Record<string, Component>>(() => {
        if (view.value === 'year') return range.value ? YearRangePicker : YearPicker
        if (view.value === 'month') return range.value ? MonthRangePicker : MonthPicker
        return range.value ? RangeCalendar : Calendar
    })
    const ui = computed<ReturnType<typeof recipe>>(() => recipe({ color: props.color, size: props.size, single: single.value, fixed: minimum.value === 'day' && props.fixedWeeks ? props.size : undefined, weekNumbers: props.weekNumbers, overview: view.value !== 'day' }))

    watch(() => props.type, () => { state.value.view = undefined })
    watch([sheet, range], ([page, enabled], _, cleanup) => {
        if (!page || !enabled) return
        const update = () => methods.alignRange(page)
        const resize = new ResizeObserver(update)
        const observer = new MutationObserver(update)
        observer.observe(page, { subtree: true, childList: true, attributeFilter: ['data-selected', 'data-highlighted', 'data-selection-start'] })
        resize.observe(page)
        update()
        cleanup(() => {
            observer.disconnect()
            resize.disconnect()
        })
    }, { flush: 'post' })
    // Reka updates the cells before the model watcher runs, including on deselection.
    watch(selection, (current, _, cleanup) => {
        const layer = current?.surface
        const viewport = layer?.parentElement
        if (!layer || !viewport) return
        const selector = '[data-slot="page"]:not([inert]) [data-selected]:not([data-outside-view])'
        let previous = viewport.querySelector<HTMLElement>(selector)
        if (previous) active.remember(previous)
        const observer = new MutationObserver(() => {
            const target = viewport.querySelector<HTMLElement>(selector)
            if (target === previous) return
            const from = previous?.getBoundingClientRect()
            const to = target?.getBoundingClientRect()
            const horizontal = !from || !to || Math.abs(to.left - from.left) >= Math.abs(to.top - from.top)
            active.transfer(layer, previous, target, horizontal)
            previous = target
        })
        observer.observe(viewport, { subtree: true, childList: true, attributeFilter: ['data-selected', 'inert'] })
        cleanup(() => observer.disconnect())
    }, { flush: 'post' })
</script>

<template>
    <div ref="root" :class="ui.root({ class: [theme?.root, $attrs.class] })">
        <UITransition variant="blur" @before-leave="methods.deactivate">
            <Picker.Root
                :key="view" v-slot="{ grid, weekDays, date }" v-bind="{ ...$attrs, class: undefined }"
                data-slot="panel" :class="ui.panel({ class: theme?.panel })" :dir="dir" :locale="locale ?? language"
                :disabled="disabled" :fixed-weeks="view === 'day' ? fixedWeeks : undefined"
                :multiple="view === minimum && !range && multiple" :placeholder="page"
                :model-value="view === minimum ? value : undefined"
                @update:placeholder="methods.show" @update:model-value="methods.select"
                @update:start-value="emit('update:startValue', $event)" @update:valid-model-value="emit('update:validModelValue', $event)"
            >
                <Picker.Header data-slot="header" :class="ui.header({ class: theme?.header })">
                    <Picker.Prev v-if="view === 'day' && yearControls" as-child :prev-page="methods.previous" :aria-label="t('calendar.prevYear')">
                        <UIButton variant="ghost" :size="size" :icon="prevYearIcon ?? (dir === 'rtl' ? 'chevrons-right' : 'chevrons-left')" v-bind="prevYear" />
                    </Picker.Prev>
                    <Picker.Prev v-if="view !== 'day' || monthControls" as-child :aria-label="t(view === 'day' ? 'calendar.prevMonth' : 'calendar.prevYear')">
                        <UIButton variant="ghost" :size="size" :icon="prevMonthIcon ?? (dir === 'rtl' ? 'chevron-right' : 'chevron-left')" v-bind="prevMonth" />
                    </Picker.Prev>
                    <Picker.Heading v-slot="{ headingValue }" data-slot="heading" :class="ui.heading({ class: theme?.heading })">
                        <slot name="heading" :date="date" :value="headingValue" :view="view" :set-view="methods.changeView" :set-placeholder="methods.show">
                            <UIButton
                                v-if="viewControl && minimum !== 'year'" variant="ghost" :size="size" :disabled="disabled" block
                                v-bind="typeof viewControl === 'object' ? viewControl : {}" @click="methods.cycle"
                            >
                                <span class="grid">
                                    <UITransition variant="blur">
                                        <span :key="headingValue" :class="ui.headingLabel({ class: theme?.headingLabel })">{{ headingValue }}</span>
                                    </UITransition>
                                </span>
                            </UIButton>
                            <span v-else :class="ui.headingLabel({ class: theme?.headingLabel })">{{ headingValue }}</span>
                        </slot>
                    </Picker.Heading>
                    <Picker.Next v-if="view !== 'day' || monthControls" as-child :aria-label="t(view === 'day' ? 'calendar.nextMonth' : 'calendar.nextYear')">
                        <UIButton variant="ghost" :size="size" :icon="nextMonthIcon ?? (dir === 'rtl' ? 'chevron-left' : 'chevron-right')" v-bind="nextMonth" />
                    </Picker.Next>
                    <Picker.Next v-if="view === 'day' && yearControls" as-child :next-page="methods.next" :aria-label="t('calendar.nextYear')">
                        <UIButton variant="ghost" :size="size" :icon="nextYearIcon ?? (dir === 'rtl' ? 'chevrons-left' : 'chevrons-right')" v-bind="nextYear" />
                    </Picker.Next>
                </Picker.Header>
                <div data-slot="body" :class="ui.body({ class: theme?.body })" @pointerleave="hover.hide(drop?.surface ?? null)">
                    <Indicator ref="drop" :class="ui.hover({ class: theme?.hover })" />
                    <Indicator v-if="single" ref="selection" :class="ui.selection({ class: theme?.selection })" />
                    <UITransition variant="blur" @before-leave="methods.deactivate">
                        <div :key="(Array.isArray(grid) ? grid[0] : grid).rows[0][0].toString()" ref="sheet" data-slot="page" :class="ui.page({ class: theme?.page })">
                            <Picker.Grid v-for="month in Array.isArray(grid) ? grid : [grid]" :key="month.rows[0][0].toString()" data-slot="grid" :class="ui.grid({ class: theme?.grid })">
                                <Picker.GridHead v-if="view === 'day'" @pointerenter="hover.hide(drop?.surface ?? null)">
                                    <Picker.GridRow :class="ui.gridWeekDaysRow({ class: theme?.gridWeekDaysRow })">
                                        <Picker.HeadCell v-if="weekNumbers" aria-hidden="true" />
                                        <Picker.HeadCell v-for="(day, index) in weekDays" :key="index" :class="ui.headCell({ class: theme?.headCell })">
                                            <slot name="week-day" :day="day">{{ day }}</slot>
                                        </Picker.HeadCell>
                                    </Picker.GridRow>
                                </Picker.GridHead>
                                <Picker.GridBody :class="ui.gridBody({ class: theme?.gridBody })">
                                    <Picker.GridRow v-for="row in month.rows" :key="row[0].toString()" :class="ui.gridRow({ class: theme?.gridRow })">
                                        <td v-if="weekNumbers && view === 'day'" :class="ui.cellWeek({ class: theme?.cellWeek })">{{ getWeekNumber(row[0], locale ?? language) }}</td>
                                        <Picker.Cell v-for="(day, index) in row" :key="day.toString()" :date="day" :class="ui.cell({ class: theme?.cell })">
                                            <span v-if="range && !index" aria-hidden="true" data-slot="range" :class="ui.range({ class: [ui.base(), theme?.range] })" />
                                            <Picker.CellTrigger v-slot="cell" as-child v-bind="view === 'day' ? { day, month: month.value } : { [view]: day }">
                                                <UIButton
                                                    as="span" shared-indicator variant="ghost" :size="size" :color="cell.selected || cell.highlighted ? color : 'neutral'"
                                                    :disabled="cell.disabled || cell.unavailable" :active="range ? cell.selectionStart || cell.selectionEnd : cell.selected"
                                                    :active-variant="variant"
                                                    data-slot="cellTrigger" :class="ui.cellTrigger({ class: theme?.cellTrigger })"
                                                    @pointerenter="methods.follow" @focus="methods.follow" @blur="hover.hide(drop?.surface ?? null)"
                                                >
                                                    <slot v-if="view === 'day'" name="day" :day="day">{{ cell.dayValue }}</slot>
                                                    <slot v-else-if="view === 'month'" name="month-cell" :month="day" :selected="cell.selected" :disabled="cell.disabled">{{ cell.monthValue }}</slot>
                                                    <slot v-else name="year-cell" :year="day" :selected="cell.selected" :disabled="cell.disabled">{{ cell.yearValue }}</slot>
                                                </UIButton>
                                            </Picker.CellTrigger>
                                        </Picker.Cell>
                                    </Picker.GridRow>
                                </Picker.GridBody>
                            </Picker.Grid>
                        </div>
                    </UITransition>
                </div>
            </Picker.Root>
        </UITransition>
    </div>
</template>
