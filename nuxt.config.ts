const storybook = process.env.STORYBOOK === 'true'

export default defineNuxtConfig({
    compatibilityDate: '2025-07-15',
    buildDir: storybook ? '.cache/storybook/nuxt' : '.nuxt',
    modules: ['./src/module'],
    devtools: { enabled: false },
    typescript: { tsConfig: { include: ['../src/**/*', '../test/**/*', '../.storybook/**/*.ts'] } },
})
