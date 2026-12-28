import data from './.cache/content/index.json' with { type: 'json' }

export default defineNuxtConfig({
    compatibilityDate: '2025-07-15',
    modules: ['../src/module'],
    dir: { public: '.cache/public' },
    $development: {
        experimental: { payloadExtraction: false, defaults: { nuxtLink: { prefetch: false } } },
    },
    colorMode: { preference: 'system', storage: 'sessionStorage' },
    devtools: { enabled: false },
    app: { head: { htmlAttrs: { lang: 'en' } } },
    nitro: { prerender: { crawlLinks: false, routes: ['/', ...data.pages.map((page) => page.url)] } },
})
