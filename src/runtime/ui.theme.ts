/** Shared control sizes, foregrounds, surfaces and matching press tints. */
const theme = {
    filled: ['solid', 'soft', 'subtle'] as const,
    fields: [
        { color: 'neutral' as const, tone: 'field-neutral' },
        { color: 'primary' as const, tone: 'field-primary' },
        { color: 'secondary' as const, tone: 'field-secondary' },
        { color: 'info' as const, tone: 'field-info' },
        { color: 'success' as const, tone: 'field-success' },
        { color: 'warning' as const, tone: 'field-warning' },
        { color: 'error' as const, tone: 'field-error' },
    ],
    join: {
        horizontal: 'not-last:rounded-e-none not-first:rounded-s-none focus-within:z-10',
        vertical: 'not-last:rounded-b-none not-first:rounded-t-none focus-within:z-10',
    },
    overlay: {
        surface: 'bg-elevated text-default ring-0 border border-(--popup-border)',
        backdrop: 'bg-soot/50 backdrop-blur-sm',
        title: 'text-lg font-medium text-default',
        close: 'size-8 justify-center rounded-md text-default interact:bg-current/10 active:bg-current/20 outline-hidden motion-safe:transition motion-safe:duration-150 motion-safe:ease-settle motion-safe:enabled:active:scale-90 motion-reduce:transition-none',
        popup: 'overlay-popup overflow-visible rounded-lg border border-(--popup-border) bg-elevated text-default shadow-lg ring-0',
        arrow: 'fill-(--popup-surface) stroke-(--popup-border)',
    },
    foreground: {
        neutral: 'text-soot dark:text-ivory',
        primary: 'text-violet-800 dark:text-violet-200',
        secondary: 'text-violet-800 dark:text-violet-200',
        info: 'text-blue-800 dark:text-blue-200',
        success: 'text-emerald-800 dark:text-emerald-200',
        warning: 'text-amber-800 dark:text-amber-200',
        error: 'text-rose-800 dark:text-rose-200',
    },
    surface: {
        neutral: { outline: '', soft: 'bg-neutral-200 dark:bg-neutral-700', subtle: '' },
        primary: { outline: 'border-aster', soft: 'bg-veil', subtle: 'bg-aster/10 border-aster/50' },
        secondary: { outline: 'border-veil', soft: 'bg-veil/85', subtle: 'bg-veil/10 border-veil/50' },
        info: { outline: 'border-azure', soft: 'bg-mist', subtle: 'bg-azure/10 border-azure/50' },
        success: { outline: 'border-jade', soft: 'bg-dew', subtle: 'bg-jade/10 border-jade/50' },
        warning: { outline: 'border-marigold', soft: 'bg-butter', subtle: 'bg-marigold/10 border-marigold/50' },
        error: { outline: 'border-poppy', soft: 'bg-petal', subtle: 'bg-poppy/10 border-poppy/50' },
    },
    variants: {
        size: {
            xs: { base: 'min-h-7 gap-1 px-2 py-1 text-xs' },
            sm: { base: 'min-h-9 gap-1.5 px-2 py-2 text-sm' },
            md: { base: 'min-h-11 gap-2 px-3 py-2.5 text-base' },
            lg: { base: 'min-h-13 gap-2.5 px-4 py-3 text-lg' },
            xl: { base: 'min-h-15 gap-3 px-5 py-4 text-xl' },
        },
        color: {
            neutral: { base: 'bg-soot text-ivory dark:bg-ivory dark:text-soot', ripple: 'bg-charcoal dark:bg-linen' },
            primary: { base: 'bg-aster text-soot', ripple: 'bg-veil' },
            secondary: { base: 'bg-veil text-soot', ripple: 'bg-ivory/50' },
            info: { base: 'bg-azure text-soot', ripple: 'bg-mist' },
            success: { base: 'bg-jade text-soot', ripple: 'bg-dew' },
            warning: { base: 'bg-marigold text-soot', ripple: 'bg-butter' },
            error: { base: 'bg-poppy text-soot', ripple: 'bg-petal' },
        },
    },
} as const

declare const __IOTA_VARIANTS__: { size?: string, color?: string }

const selected = typeof __IOTA_VARIANTS__ === 'undefined' ? {} : __IOTA_VARIANTS__

/** Apply configured defaults only to variants supported by Iota. */
function resolveVariant<T extends string>(choices: Record<T, unknown>, value: string | undefined, fallback: T): T {
    return value && Object.hasOwn(choices, value) ? value as T : fallback
}

/** Shared recipes with the module's control defaults. */
export default {
    ...theme,
    defaultVariants: {
        size: resolveVariant(theme.variants.size, selected.size, 'md'),
        color: resolveVariant(theme.variants.color, selected.color, 'neutral'),
    },
} as const
