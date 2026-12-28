# Rendering the Iota banner

The Nuxt scene imports the local Iota module. The renderer runs two copies
of the scene in Chrome, one per theme. It clips the light frame around the
theme switch while both pages continue animating. The clock advances in
20 ms steps so capture speed does not affect the controls' transitions.

Install the repository dependencies with pnpm. From the repository root,
start the scene with Chrome installed locally.

```sh
pnpm exec nuxt dev docs/banner --port 3498
```

In another terminal, install the capture tools in the ignored cache and
record the banner.

```sh
cd docs/banner
npm install --prefix .cache --no-save playwright-core@1.66.1 sharp@0.35.6
NODE_PATH="$PWD/.cache/node_modules" node render.cjs
```

The renderer writes the 50 fps GIF and a full-resolution still to
`docs/assets`. Intermediate PNGs stay in `.cache/frames`. Check both
theme transitions on light and dark backgrounds before committing.
