import { pages } from '../.cache/content/index.json'
const files = import.meta.glob('../.cache/content/[0-9]*.json', { import: 'default' })
export const guideAt = (index) => files['../.cache/content/' + index + '.json']()
export function preloadGuide(event) {
    const link = event.target.closest('a')
    if (!link || link.contains(event.relatedTarget)) return
    const index = pages.findIndex((page) => page.url === link.pathname)
    if (index >= 0) void guideAt(index).catch(() => {})
}
