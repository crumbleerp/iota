<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/crumbleerp/iota/main/docs/assets/header.png" />
    <img src="https://raw.githubusercontent.com/crumbleerp/iota/main/docs/assets/header.webp" alt="Iota UI components for Nuxt and Vue switching between dark and light themes" width="100%" />
  </picture>
</p>

<h1 align="center">Iota</h1>

<p align="center">
  Iota is a motion-first UI library for Nuxt and Vue. Give your product a distinctive rhythm and a tactile feel without building a design system from scratch.
</p>

<p align="center">
  <a href="src/runtime/components">Components</a> ·
  <a href="#configure-nuxt">Configuration</a> ·
  <a href="app/app.vue">Example</a> ·
  <a href="CONTRIBUTING.md">Contributing</a> ·
  <a href="https://www.npmjs.com/package/@crumbleerp/iota">npm</a> ·
  <a href="https://github.com/crumbleerp/iota/releases">Releases</a>
</p>

## Install

```sh
pnpm add @crumbleerp/iota
```

## Configure Nuxt

```ts
export default defineNuxtConfig({
    modules: ['@crumbleerp/iota'],
})
```

By default, Iota registers `UI` components and Nuxt UI registers `Nuxt`
components. Wrap the application in the Nuxt UI provider.

```vue
<template>
    <NuxtApp>
        <UICard title="Notifications">
            <UISwitch label="Email updates" />
        </UICard>
        <UINotificationGroup />
    </NuxtApp>
</template>
```

### Independent prefixes

```ts
export default defineNuxtConfig({
    modules: ['@crumbleerp/iota'],
    iota: {
        prefix: 'I',
        ui: { prefix: 'U' },
        kit: { components: { priority: 4 } },
        fonts: false,
        colorMode: false,
        theme: {
            transitions: false,
            defaultVariants: { color: 'primary', size: 'lg' },
        },
    },
})
```

This registers `IButton`, `ICard` and `ISwitch` alongside `UApp` and `UButton`.
Use different prefixes to avoid name collisions. Changing the prefix leaves
the `UI.Icon` TypeScript namespace and composable names intact.

| Option | Effect |
| --- | --- |
| `iota.prefix` | Sets the public component prefix. Defaults to `UI`. |
| `iota.ui` | Passes options to the underlying Nuxt UI module, including its own prefix. |
| `iota.kit.components` | Configures Nuxt Kit directory registration with `priority`, `global`, `watch`, `transpile` and `ignore`. Internal components stay private. |
| `iota.theme.defaultVariants` | Sets the shared control size and accent color. The default accent is `neutral`. Explicit component values take precedence. |
| `iota.previews` | Enables GIF rendering for editor links. Defaults to false. Static previews and runtime animation work without it. |

The [options type](src/module.d.mts) extends Nuxt UI’s `ModuleOptions`.
Shared settings such as `fonts`, `colorMode`, `theme`, `prose`, `content`,
`eslint` and `experimental` pass through to Nuxt UI. Nested `iota.ui`
settings take precedence over shared settings, followed by the application's
`ui` configuration. Nuxt UI theme generation settings apply to its primitives.
Iota also ships its own CSS, animation recipes and local Onest and Cousine fonts.

## Try Iota

The [catalog](src/runtime/components) contains 63 components. Each directory
includes a Vue source file, a guide and interactive Storybook examples.

Use Node 24.16 or later with pnpm 11.8.

```sh
pnpm install --frozen-lockfile
pnpm storybook
```

Run `pnpm dev` for the [Nuxt playground](app/app.vue). Run `pnpm pack` to build
the package locally. In a Nuxt application, install that archive with
`pnpm add /path/to/crumbleerp-iota-0.1.0.tgz`.

## Visual identity

Explore the [visual identity](docs/identity/), [motion guidelines](docs/identity/08-motion.md),
[iconography](docs/identity/09-iconography.md) and [brand assets](docs/brand.md).
