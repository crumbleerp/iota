import motion from '../../../../../docs/identity/assets/motion/press.gif'
import Markdown from './Markdown.vue'
import type { Meta, StoryObj } from '@storybook-vue/nuxt'

const MARKDOWN_TEXT = [
    '# Deployment notes',
    'Revision **42** is live in *Frankfurt*. The previous build, ~~rev-041~~, is available for rollback.',
    'Visit the [Vue guide](https://vuejs.org/guide/) or inspect `deployment.status` in the console.',
].join('\n\n')

const MARKDOWN_LIST = [
    '## Release checklist',
    '1. Build the production image.\n2. Run the checks.\n   - Verify the database connection.\n   - Confirm the health endpoint returns `200`.\n3. Switch traffic to **Catalog**.',
    '### After rollout',
    '- Watch request latency.\n- Review error rates.\n- Archive the previous build.',
].join('\n\n')

const MARKDOWN_QUOTE = '> Keep the previous revision available until all regions report a healthy deployment.'
const MARKDOWN_TABLE = '| Service | Revision | Status |\n| --- | ---: | --- |\n| **Catalog** | 42 | Ready |\n| Dashboard | 43 | Starting |'
const MARKDOWN_IMAGE = `![Deploy button with a ripple and loading indicator](${motion})`

const meta = {
    title: 'Data/Markdown',
    component: Markdown,
    args: {
        class: 'w-full max-w-2xl',
        value: [
            MARKDOWN_TEXT,
            MARKDOWN_QUOTE,
            '## Environments',
            MARKDOWN_TABLE,
            MARKDOWN_LIST,
            '---',
            '## Deployment action',
            '```vue\n<UIButton label="Deploy" color="neutral" loading="auto" />\n```',
            MARKDOWN_IMAGE,
            '### Rollback',
            '> **On-call engineer**\n>\n> If the error rate rises, switch back to `rev-041`.\n>\n> > Keep the logs for the incident review.',
            '#### Audit trail',
            'Build completed at 09:41 UTC.  \nTraffic switched at 09:43 UTC.',
            '##### Source',
            'Automated release report.',
            '###### End of report',
        ].join('\n\n'),
    },
} satisfies Meta<typeof Markdown>

/** Render Markdown from the value control. */
export default meta

/** Edit the source to preview headings, links, lists and code. */
export const Default: StoryObj<typeof meta> = {}

/** Compare all six heading levels, inline formatting, links, line breaks and a divider. */
export const Typography: StoryObj<typeof meta> = {
    args: { value: [MARKDOWN_TEXT, '---', '## Environments', '### Production', '#### Revision 42', '##### Build details', '###### Timestamp', '09:41 UTC  \nFrankfurt'].join('\n\n') },
}

/** Compare a short quote, a multi-paragraph note and a nested reply. */
export const Quote: StoryObj<typeof meta> = {
    args: { value: [
        MARKDOWN_QUOTE,
        '> **Release review**\n>\n> Traffic is back to normal. Wait for the last health check before removing the previous image.',
        '> Can we deploy to the next region?\n>\n> > Yes. The `production` checks passed.',
    ].join('\n\n') },
}

/** Mix numbered steps, nested bullets and inline code. */
export const Lists: StoryObj<typeof meta> = { args: { value: MARKDOWN_LIST } }

/** Render a local animation inside a linked image. */
export const Image: StoryObj<typeof meta> = { args: { value: `## Button motion\n\n[${MARKDOWN_IMAGE}](${motion})` } }

/** Compare Vue and TypeScript highlighting with the plain text fallback. */
export const Code: StoryObj<typeof meta> = {
    args: { value: [
        '```vue\n<template>\n    <UIField v-model="name" placeholder="Project" />\n</template>\n```',
        '```ts\nconst revision: number = 42\nconst project = "Catalog"\n```',
        '```js\nexport const ready = services.every(service => service.online)\n```',
        '```json\n{ "name": "Catalog", "revision": 42, "ready": true }\n```',
        '```css\n.status { color: var(--ui-text); }\n```',
        '```html\n<main aria-label="Catalog">Revision 42</main>\n```',
        '```bash\n# Check the current revision\necho "$REVISION"\n```',
        '```log\n09:41:03   catalog   rev-042   ready\n```',
    ].join('\n\n') },
}

/** Render a compact table that scrolls horizontally on small screens. */
export const Table: StoryObj<typeof meta> = {
    args: { value: MARKDOWN_TABLE },
}

/** Raw HTML stays visible as text and cannot mount a component. */
export const InlineHtml: StoryObj<typeof meta> = {
    args: { value: '<button>Deploy</button>\n\nUse `UIButton` for the actual control.' },
}

/** Override the quotation mark and heading slots. */
export const Theme: StoryObj<typeof meta> = {
    args: { theme: { mark: 'text-default underline underline-offset-4', heading: 'font-semibold' } },
}
