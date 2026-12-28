// Convert rendered Vue nodes to a usage example without exposing the story harness.
export function example(root, component, name, fallback, variant) {
    if (name === 'UIProgressGroup' && variant === 'Size')
        return `<script setup lang="ts">
const sizes = ['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const
const items = [
    { value: 42, color: 'neutral' },
    { value: 18, color: 'info' },
    { value: 9, color: 'warning' },
]
</script>

<template>
    <div class="grid w-96 max-w-full gap-4">
        <div v-for="size in sizes" :key="size" class="grid gap-2 text-sm">
            {{ size }}
            <UIProgressGroup :items="items" :size="size" :max="128" />
        </div>
    </div>
</template>`
    const declarations = []
    const imports = new Set()
    const variables = new Map()
    function serialize(value) {
        if (typeof value === 'function') throw Error('Use the story callback')
        if (value?.calendar && typeof value.toDate === 'function') {
            if (value.calendar.identifier !== 'gregory' || 'hour' in value) throw Error('Use the date example')
            imports.add("import { CalendarDate } from '@internationalized/date'")
            return 'new CalendarDate(' + [value.year, value.month, value.day].join(', ') + ')'
        }
        if (Array.isArray(value)) return '[\n    ' + value.map(serialize).join(',\n    ') + '\n]'
        if (value && typeof value === 'object')
            return (
                '{ ' +
                Object.entries(value)
                    .filter(([, v]) => v !== undefined)
                    .map(([k, v]) => (/^[a-zA-Z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)) + ': ' + serialize(v))
                    .join(', ') +
                ' }'
            )
        return JSON.stringify(value)?.replaceAll('<', '\\u003c')
    }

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
            if (typeof value === 'function' && !['ref', 'onUpdate:modelValue'].includes(key))
                throw Error('Use the story handler')
            if (
                value == null ||
                ['key', 'ref', 'ref_for', 'ref_key'].includes(key) ||
                key.startsWith('on') ||
                typeof value === 'function'
            )
                continue
            const attr = key.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())
            if (!/^[a-z][a-z0-9-]*$/.test(attr)) continue
            if (key === 'modelValue' && props['onUpdate:modelValue']) {
                imports.add("import { shallowRef } from 'vue'")
                const id = 'value' + (declarations.length || '')
                declarations.push('const ' + id + ' = shallowRef(' + serialize(value) + ')')
                attrs.push('v-model="' + id + '"')
            } else if (typeof value === 'string') attrs.push(attr + '="' + escape(value) + '"')
            else if (value === true) attrs.push(attr)
            else if (typeof value === 'object') {
                const expression = serialize(value)
                let id = variables.get(expression)
                if (!id) {
                    const base = ['items', 'groups', 'options', 'theme', 'error', 'defaultValue'].includes(key)
                        ? key
                        : 'data'
                    id =
                        base +
                        (declarations.some((d) => d.startsWith('const ' + base + ' =')) ? declarations.length : '')
                    variables.set(expression, id)
                    declarations.push('const ' + id + ' = ' + expression)
                }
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
        const script = declarations.length
            ? '<script setup>\n' +
              (imports.size ? [...imports].join('\n') + '\n\n' : '') +
              declarations.join('\n') +
              '\n</script>\n\n'
            : ''
        return script + '<template>\n' + template + '\n</template>'
    } catch {
        return fallback
    }
}
