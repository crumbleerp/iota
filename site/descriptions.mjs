const guidance = {
    Progress: {
        Default: 'The bar shows 60 of 100 steps. Use the Storybook controls to change the value.',
        Inverted: 'The fill starts at the opposite end. Use the orientation control in Storybook to compare both axes.',
    },
    Title: {
        Compact: 'Use `compact` to reduce the gap between the title and the description.',
    },
    Field: {
        Search: 'Use the search control in Storybook to switch between search states.',
    },
    Markdown: {
        Default: 'Edit the value control in Storybook to preview headings, links, lists and code.',
    },
    Calendar: {
        Default:
            'Use `v-model` to read the selected day. Click the month heading to switch to the month grid, then click the year to jump across years. Select a month to return to the day grid.',
        Month: 'Set `type="month"` to select an entire month. The default `date` mode lets you pick an individual day.',
        Year: 'Set `type="year"` to stop at the year grid. This works well for an annual report or a graduation year.',
        Multiple:
            'Enable `multiple` to select independent dates. Bind an array to `v-model` and select a highlighted date again to remove it.',
        Range: 'Enable `range` to select a continuous interval. Pick the start, then move to the end date to preview the interval before confirming it.',
    },
    ProgressGroup: {
        Items: 'Pass an array to `items`. Each entry supplies a share of the same total. Omit `icon` to show a color dot beside the label.\n\n- `value?: number`\n- `label?: string`\n- `color?: string`\n- `icon?: string`\n- `slot?: string`\n- `tooltip?: boolean | string`',
        Max: 'Set `max` to the total capacity in the same units as the item values. The default is `100`. With a capacity of 128 GB, a 32 GB segment fills a quarter of the track.',
        Size: 'Use `size` to set the thickness of the track. The default is `md`. Each row uses the same three values so you can compare thickness without changing the proportions.',
    },
    Menu: {
        Items: 'Pass an array to `items`. Use `to` for navigation and `onSelect` for actions. Nest entries under `children` to create a branch.\n\n- `label?: string`\n- `description?: string`\n- `value?: string`\n- `disabled?: boolean`\n- `onSelect?: (event: Event) => void`',
    },
}
export function describeStory(title, name, text, props) {
    if (guidance[title]?.[name]) return guidance[title][name]
    const prop = props.find((p) => !p.global && p.name.toLowerCase() === name.toLowerCase())
    if (!prop) return text
    const key = prop.name.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())
    const body = (text || prop.description || '').replace(new RegExp('\\b' + key + '\\b', 'g'), '`' + key + '`')
    const fallback =
        prop.default && /^(true|false|\d+|['"][\w-]+['"])$/.test(prop.default)
            ? ' The default is `' + prop.default.replace(/['"]/g, '') + '`.'
            : ''
    return (
        body +
        fallback +
        (body.includes('`' + key + '`') ? '' : '\n\n`' + key + '?: ' + prop.type.replaceAll('`', '') + '`')
    )
}
