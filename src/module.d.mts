import type { ModuleOptions } from '@nuxt/ui'
import type { ComponentsDir, NuxtModule } from 'nuxt/schema'

/** Options accepted by the iota key of nuxt.config.ts. */
export interface IotaOptions extends ModuleOptions {
    /** Prefix for Iota components. Defaults to UI. */
    prefix?: string
    /** Overrides for the underlying Nuxt UI module. Its default prefix is Nuxt. */
    ui?: ModuleOptions
    /** Nuxt Kit registration options for the public component directory. */
    kit?: {
        components?: Pick<ComponentsDir, 'global' | 'priority' | 'watch' | 'transpile' | 'ignore'>
    }
    /** Render local GIF previews for motion icons. */
    previews?: boolean
}

declare const iota: NuxtModule<IotaOptions>
export default iota
