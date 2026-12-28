import { cpSync, rmSync } from 'node:fs'
const out = 'dist/pages'
rmSync(out, { recursive: true, force: true })
cpSync('site/.output/public', out, { recursive: true })
