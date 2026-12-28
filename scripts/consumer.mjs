import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import pkg from '../package.json' with { type: 'json' }

const cwd = mkdtempSync(join(tmpdir(), 'iota-'))
const run = (...args) => execFileSync('pnpm', args, { cwd, stdio: 'inherit' })
const read = path => readFileSync(join(cwd, path), 'utf8')
const write = (path, value) => writeFileSync(join(cwd, path), value)

try {
    execFileSync('pnpm', ['pack', '--pack-destination', cwd], { stdio: 'inherit' })
    const dependencies = Object.fromEntries(['nuxt', 'nitro', 'vue', 'vue-router', 'typescript', 'vue-tsc'].map(key => [key, pkg.devDependencies[key]]))
    dependencies[pkg.name] = `file:crumbleerp-iota-${pkg.version}.tgz`
    write('package.json', JSON.stringify({ private: true, type: 'module', packageManager: pkg.packageManager, dependencies }))
    copyFileSync('tsconfig.json', join(cwd, 'tsconfig.json'))
    copyFileSync('pnpm-workspace.yaml', join(cwd, 'pnpm-workspace.yaml'))
    mkdirSync(join(cwd, 'app'))
    run('install', '--prefer-offline')
    write('nuxt.config.ts', "export default defineNuxtConfig({ compatibilityDate: '2025-07-15', modules: ['@crumbleerp/iota'] })")
    run('exec', 'nuxt', 'prepare')
    assert.match(read('.nuxt/ui/input.ts'), /"defaultVariants": \{[^}]*"color": "neutral"/)
    const components = read('.nuxt/types/components.d.ts')
    assert.match(components, /\bUIButton:/)
    assert.match(components, /\bNuxtApp:/)
    assert.doesNotMatch(components, /\bUIIconGlyph:/)
    write('nuxt.config.ts', `export default defineNuxtConfig({
        compatibilityDate: '2025-07-15',
        modules: ['@crumbleerp/iota'],
        devtools: { enabled: false },
        iota: {
            prefix: 'I',
            ui: { prefix: 'U' },
            kit: { components: { priority: 4 } },
            colorMode: false,
            theme: { transitions: false, defaultVariants: { size: 'lg', color: 'primary' } },
        },
    })`)
    write('app/app.vue', `<script setup lang="ts">
        const enabled = ref<boolean>(true)
        const notify = useNotifications()
    </script>
    <template>
        <UApp>
            <ICard title="Iota smoke test">
                <ISwitch v-model="enabled" label="Alerts" />
                <IButton icon="check" label="Verify" @click="notify.add('Ready')" />
                <IBadge data-test="default">Default accent</IBadge>
                <IBadge data-test="explicit" color="success">Explicit accent</IBadge>
                <INotificationGroup />
            </ICard>
        </UApp>
    </template>`)
    run('exec', 'nuxt', 'typecheck')
    run('exec', 'nuxt', 'generate')
    const html = read('.output/public/index.html')
    for (const match of ['Iota smoke test', 'role="switch"', 'Verify', 'min-h-13', 'bg-aster']) assert.ok(html.includes(match), match)
    assert.match(html, /<span (?=[^>]*data-test="default")[^>]*bg-aster/)
    assert.match(html, /<span (?=[^>]*data-test="explicit")[^>]*bg-jade/)
    assert.doesNotMatch(read('.nuxt/types/components.d.ts'), /\bUIButton:/)
} finally {
    rmSync(cwd, { recursive: true, force: true })
}
