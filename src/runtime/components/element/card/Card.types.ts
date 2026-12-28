import type Button from '../button/Button.vue'

/** Actions shared by cards and the panels that embed them. */
export interface CardActions {
    actions?: Parameters<typeof Button<UI.Icon.Name>>[0][]
}
