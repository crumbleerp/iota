import type { NuxtModule } from 'nuxt/schema'

/** Controls optional editor assets. */
export interface IotaOptions {
    /** Render local GIF previews for motion icons. */
    previews?: boolean
}

declare const iota: NuxtModule<IotaOptions>
export default iota
