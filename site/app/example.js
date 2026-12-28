// Convert rendered Vue nodes to a usage example without exposing the story harness.
export function example(root, component, name, fallback) {
    const declarations = []
    const escape = (text) => String(text).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
    function format(node, depth) {
        const indent = '    '.repeat(depth)
        if (Array.isArray(node))
            return node
                .map((n) => format(n, depth))
                .filter(Boolean)
                .join('\n')
        if (node == null || typeof node === 'boolean') return ''
        if (typeof node !== 'object') return indent + escape(node)
        const { type, props, children } = node
        if (typeof type === 'symbol') return format(children, depth)
        const tag =
            typeof type === 'string' ? type : type === component ? name : type?.__name ? 'UI' + type.__name : null
        if (
            !tag ||
            (typeof children === 'object' &&
                children &&
                !Array.isArray(children) &&
                Object.keys(children).some((k) => !k.startsWith('_')))
        )
            throw Error('Use the authored slot example')
        const attrs = []
        for (const [key, value] of Object.entries(props || {})) {
            if (
                value == null ||
                ['key', 'ref', 'ref_for', 'ref_key'].includes(key) ||
                key.startsWith('on') ||
                typeof value === 'function'
            )
                continue
            const attr = key.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())
            if (!/^[a-z][a-z0-9-]*$/.test(attr)) continue
            if (typeof value === 'string') attrs.push(attr + '="' + escape(value) + '"')
            else if (value === true) attrs.push(attr)
            else if (typeof value === 'object') {
                const id = 'data' + declarations.length
                declarations.push('const ' + id + ' = ' + JSON.stringify(value, null, 2))
                attrs.push(':' + attr + '="' + id + '"')
            } else attrs.push(':' + attr + '="' + value + '"')
        }
        const start = indent + '<' + [tag, ...attrs].join(' ')
        const content = format(children, depth + 1)
        return content ? start + '>\n' + content + '\n' + indent + '</' + tag + '>' : start + ' />'
    }
    try {
        const template = format(root, 1)
        if (!template.includes('<' + name)) return fallback
        const script = declarations.length ? '<script setup>\n' + declarations.join('\n') + '\n</script>\n\n' : ''
        return script + '<template>\n' + template + '\n</template>'
    } catch {
        return fallback
    }
}
