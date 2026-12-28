# Contributing to Iota

Use the [issue forms](https://github.com/crumbleerp/iota/issues/new/choose) to report a bug, suggest a component or clarify documentation. For a rendering bug, include a minimal Vue example and the active color mode. Remove credentials and personal data from screenshots and logs.

## Run the kit locally

Use Node.js 24.16 or later and pnpm 11.8. From the repository root, run `pnpm install --frozen-lockfile`. Start Storybook with `pnpm storybook` or the [Nuxt playground](app/app.vue) with `pnpm dev`.

## Change a component

Find its directory in the [component catalog](src/runtime/components). Keep the Vue implementation, component guide and Storybook examples in sync. Include a regression test for a bug fix. For interactive changes, check focus, keyboard controls, both color modes and reduced motion where applicable.

## Verify a change

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm storybook:build
```

For module or packaging changes, also run `node scripts/consumer.mjs`. This installs the packed module in a clean Nuxt app and verifies default and custom component prefixes.

Keep commits atomic. In the pull request, link the issue, describe the behavior and note which checks you ran. Include before and after screenshots for visible changes.
