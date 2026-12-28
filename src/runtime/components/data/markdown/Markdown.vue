<script setup lang="ts">
    import { marked, type Token, type Tokens } from 'marked'
    import { h, type VNodeChild } from 'vue'
    import UISeparator from '../../element/separator/Separator.vue'
    import Quote from '../../internal/quote/Quote.vue'
    import { MARKDOWN_HIGHLIGHT } from './Markdown.const'
    import recipe from './Markdown.theme'

    const props = defineProps<{
        value: string
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
    }>()

    const styles = recipe()
    const methods = {
        resolveUrl(href: string, image = false) {
            try {
                const url = new URL(href, 'https://localhost/')
                if (url.protocol === 'https:' || url.protocol === 'http:' || (!image && url.protocol === 'mailto:')) return href
            }
            catch {
                return undefined
            }
        },
        renderCode(token: Tokens.Code) {
            const language = token.lang?.split(/\s/)[0]?.toLowerCase()
            const attrs = { 'data-language': language, class: styles.code({ class: props.theme?.code }) }
            const code = language && MARKDOWN_HIGHLIGHT.getLanguage(language)
                ? h('code', { ...attrs, innerHTML: MARKDOWN_HIGHLIGHT.highlight(token.text, { language, ignoreIllegals: true }).value })
                : h('code', attrs, token.text)
            return h('pre', { tabindex: 0, class: styles.pre({ class: props.theme?.pre }) }, [code])
        },
        renderRow(cells: Tokens.TableCell[]) {
            return h('tr', { class: cells[0]?.header ? undefined : styles.row({ class: props.theme?.row }) }, cells.map(cell => h(cell.header ? 'th' : 'td', {
                class: styles.cell({ header: cell.header, class: props.theme?.cell }),
                scope: cell.header ? 'col' : undefined,
                style: { textAlign: cell.align ?? undefined },
            }, cell.tokens.map(methods.renderToken))))
        },
        renderItem(item: Tokens.ListItem) {
            return h('li', item.tokens.map(methods.renderToken))
        },
        renderToken(token: Token): VNodeChild {
            switch (token.type) {
            case 'space': return undefined
            case 'br': return h('br')
            case 'hr': return h(UISeparator, { theme: { border: styles.rule({ class: props.theme?.rule }) } })
            case 'heading': return h(`h${token.depth}`, { class: styles.heading({ depth: token.depth, class: props.theme?.heading }) }, token.tokens?.map(methods.renderToken))
            case 'paragraph': return h('p', token.tokens?.map(methods.renderToken))
            case 'strong':
            case 'del':
            case 'em': return h(token.type, token.tokens?.map(methods.renderToken))
            case 'blockquote': return h(Quote, {
                class: styles.quote({ class: props.theme?.quote }), theme: { mark: props.theme?.mark },
            }, { default: () => token.tokens?.map(methods.renderToken) })
            case 'link': return h('a', { href: methods.resolveUrl(token.href), title: token.title, class: styles.link({ class: props.theme?.link }) }, token.tokens?.map(methods.renderToken))
            case 'image': return h('img', { src: methods.resolveUrl(token.href, true), alt: token.text, title: token.title, loading: 'lazy', class: styles.image({ class: props.theme?.image }) })
            case 'list': return h(token.ordered ? 'ol' : 'ul', {
                start: token.ordered ? token.start : undefined,
                class: styles.list({ ordered: token.ordered, class: props.theme?.list }),
            }, token.items.map(methods.renderItem))
            case 'table': return h('div', { class: styles.viewport({ class: props.theme?.viewport }) }, [
                h('table', { class: styles.table({ class: props.theme?.table }) }, [
                    h('thead', { class: styles.header({ class: props.theme?.header }) }, [methods.renderRow(token.header)]),
                    h('tbody', token.rows.map(methods.renderRow)),
                ]),
            ])
            case 'codespan': return h('code', { class: styles.inline({ class: props.theme?.inline }) }, token.text)
            case 'code': return methods.renderCode(token as Tokens.Code)
            case 'escape': return token.text
            case 'text': return token.tokens?.map(methods.renderToken) ?? token.text
            default: return token.raw
            }
        },
        renderDocument() {
            return h('article', { class: styles.root({ class: props.theme?.root }) }, marked.lexer(props.value).map(methods.renderToken))
        },
    }
</script>

<template>
    <component :is="methods.renderDocument" />
</template>
