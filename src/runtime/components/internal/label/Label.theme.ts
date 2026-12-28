import { UI_COLORS } from '../../../ui.const'
import global from '../../../ui.theme'

/** Shared flat surfaces for keycaps and status labels. */
export default {
    variants: {
        color: { neutral: '', primary: '', secondary: '', info: '', success: '', warning: '', error: '' },
        variant: {
            solid: '',
            outline: 'border bg-elevated text-default',
            soft: '',
            subtle: 'border',
        },
    },
    compoundVariants: UI_COLORS.flatMap(color => [
        { color, variant: 'solid' as const, class: global.variants.color[color].base },
        { color, variant: 'outline' as const, class: [global.foreground[color], global.surface[color].outline || 'border-current/20'] },
        { color, variant: 'soft' as const, class: [global.surface[color].soft, color === 'neutral' ? global.foreground.neutral : 'text-soot'] },
        { color, variant: 'subtle' as const, class: global.surface[color].subtle || 'bg-current/5 border-current/15' },
    ]),
}
