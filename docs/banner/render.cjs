const { chromium } = require('playwright-core')
const fs = require('node:fs')
;(async () => {
    fs.mkdirSync('.cache/frames', { recursive: true })
    const browser = await chromium.launch({ channel: 'chrome', headless: true })
    try {
        const page = await browser.newPage({
            viewport: { width: 1400, height: 490 },
            colorScheme: 'dark',
            deviceScaleFactor: 10 / 7,
        })
        page.on('pageerror', (e) => console.log(e.message.slice(0, 160)))

        await page.route('**/stage.html', (r) =>
            r.fulfill({
                contentType: 'text/html',
                body: `<style>body{margin:0;overflow:hidden}iframe{position:absolute;inset:0;border:0;width:100%;height:100%;background:transparent}iframe+iframe{opacity:0}</style><iframe src="/?theme=dark"></iframe><iframe src="/?theme=light"></iframe>`,
            }),
        )
        await page.goto('http://localhost:3498/stage.html', { waitUntil: 'networkidle' })
        await page.waitForFunction(() => [...document.querySelectorAll('iframe')].every((f) => f.contentWindow.advance))
        await page.evaluate(() =>
            document.querySelectorAll('iframe').forEach((f, i) => {
                f.contentDocument.documentElement.classList.toggle('dark', !i)
                f.contentDocument.documentElement.classList.toggle('light', !!i)
            }),
        )
        await page.waitForTimeout(800)
        if (
            await page.evaluate(() =>
                document.querySelectorAll('iframe')[1].contentDocument.documentElement.classList.contains('dark'),
            )
        )
            throw Error('Light theme missing')
        await page.clock.install()
        await page.clock.pauseAt(new Date(Date.now() + 300))
        await page.evaluate(() => {
            const start = new WeakMap()
            window.tick = async (t) => {
                const frames = Array.from(document.querySelectorAll('iframe'))
                frames[1].style.opacity = Math.min(1, Math.max(0, (t - 2080) / 280), Math.max(0, (6860 - t) / 280))
                for (const f of frames) {
                    await f.contentWindow.advance(t)
                    const doc = f.contentDocument
                    for (const a of doc.getAnimations()) {
                        if (!start.has(a)) {
                            if (a.playState === 'paused') continue
                            start.set(a, t)
                            a.pause()
                        }
                        a.currentTime = t - start.get(a)
                        if (a.currentTime >= a.effect.getComputedTiming().endTime) a.finish()
                    }
                }
            }
        })
        for (let i = 0; i < 400; i++) {
            await page.evaluate((n) => tick(n), i * 20)
            if (!(i % 50)) console.log(i, 'of 400 frames')
            await page.clock.runFor(20)
            await page.screenshot({
                path: '.cache/frames/' + String(i).padStart(3, '0') + '.png',
                omitBackground: true,
            })
        }
    } finally {
        await browser.close()
    }
    const sharp = require('sharp')
    const width = 1600,
        height = 560,
        count = 400
    const size = width * height * 4

    const pixels = Buffer.allocUnsafe(count * size)
    for (let i = 0; i < count; i++) {
        const data = await sharp('.cache/frames/' + String(i).padStart(3, '0') + '.png')
            .resize(width)
            .ensureAlpha()
            .raw()
            .toBuffer()
        for (const x of [0, width - 1])
            for (const y of [0, height - 1]) {
                if (data[(y * width + x) * 4 + 3]) throw Error('Opaque corner in frame ' + i)
            }
        data.copy(pixels, i * size)
    }
    const raw = { width, height: count * height, pageHeight: height, channels: 4 }
    console.log(
        await sharp(pixels, { raw, limitInputPixels: count * width * height })
            .webp({
                delay: Array(count).fill(20),
                loop: 0,
                lossless: true,
                effort: 3,
                keepDuplicateFrames: true,
            })
            .toFile('../assets/header.webp'),
    )
    fs.copyFileSync('.cache/frames/000.png', '../assets/header.png')
})()
