<script setup lang="ts">
    import { useClipboard } from '@vueuse/core'
    import { marked, type Token, type Tokens } from 'marked'
    import { defineComponent, h, type VNodeChild } from 'vue'
    import UIButton from '../../element/button/Button.vue'
    import UISeparator from '../../element/separator/Separator.vue'
    import Quote from '../../internal/quote/Quote.vue'
    import UIPreview from '../../overlay/preview/Preview.vue'
    import { MARKDOWN_HIGHLIGHT } from './Markdown.const'
    import recipe from './Markdown.theme'

    const props = defineProps<{
        value: string
        preview?: boolean
        theme?: Partial<Record<keyof typeof recipe.slots, string>>
    }>()

    const styles = recipe()
    const Copy = defineComponent({
        props: { source: { type: String, required: true } },
        setup(input) {
            const { copy, copied } = useClipboard({ legacy: true })
            return () => h(UIButton, {
                size: 'xs', variant: 'ghost', square: true,
                icon: copied.value ? 'check' : 'copy',
                'aria-label': copied.value ? 'Copied' : 'Copy code',
                onClick: () => copy(input.source),
            })
        },
    })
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
            return h('div', { class: styles.block() }, [
                h('pre', { tabindex: 0, class: styles.pre({ class: props.theme?.pre }) }, [code]),
                h('div', { class: styles.copy() }, [h(Copy, { source: token.text })]),
            ])
        },
        renderSignature(token: Token, collapsible = false): VNodeChild {
            if (token.type === 'link') {
                return h('a', { href: methods.resolveUrl(token.href), class: styles.link() }, token.tokens?.map(child => methods.renderSignature(child)))
            }
            if (token.type !== 'codespan') return methods.renderToken(token)
            const signature = h('code', {
                class: styles.signature({ class: [
                    !collapsible && styles.inline({ class: props.theme?.inline }),
                    props.theme?.signature,
                ] }),
                innerHTML: MARKDOWN_HIGHLIGHT.highlight(token.text, { language: 'typescript', ignoreIllegals: true }).value,
            })
            if (!collapsible || token.text.length <= 180) return signature
            return h('details', [
                h('summary', { class: styles.summary() }, [h('code', `${token.text.slice(0, 64) }…`)]),
                signature,
            ])
        },
        renderRow(cells: Tokens.TableCell[], reference = false) {
            return h('tr', { class: cells[0]?.header ? undefined : styles.row({ class: props.theme?.row }) }, cells.map((cell, index) => h(cell.header ? 'th' : 'td', {
                class: styles.cell({ header: cell.header, class: [reference && (index === 1 ? styles.typeColumn() : styles.keyColumn()), props.theme?.cell] }),
                scope: cell.header ? 'col' : undefined,
                style: { textAlign: cell.align ?? undefined },
            }, cell.tokens.map(token => reference && index === 1 && !cell.header ? methods.renderSignature(token, true) : methods.renderToken(token)))))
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
            case 'link': {
                const src = methods.resolveUrl(token.href, true)
                const image = token.tokens?.length === 1 && token.tokens[0]?.type === 'image' ? token.tokens[0] : undefined
                if (props.preview && src && /\.(?:png|gif|svg|webp|jpe?g|avif)(?:[?#]|$)/i.test(src)) {
                    if (image) return h(UIPreview, { src, alt: image.text, thumbnail: methods.resolveUrl(image.href, true), title: token.title ?? undefined })
                    return h(UIPreview, { src, alt: token.text, theme: { trigger: 'text-default underline underline-offset-4' } }, { default: () => token.text })
                }
                return h('a', { href: methods.resolveUrl(token.href), title: token.title, class: styles.link({ class: props.theme?.link }) }, token.tokens?.map(methods.renderToken))
            }
            case 'image': {
                const src = methods.resolveUrl(token.href, true)
                if (props.preview && src) return h(UIPreview, { src, alt: token.text, title: token.title ?? undefined })
                return h('img', { src: methods.resolveUrl(token.href, true), alt: token.text, title: token.title, loading: 'lazy', class: styles.image({ class: props.theme?.image }) })
            }
            case 'list': return h(token.ordered ? 'ol' : 'ul', {
                start: token.ordered ? token.start : undefined,
                class: styles.list({ ordered: token.ordered, class: props.theme?.list }),
            }, token.items.map(methods.renderItem))
            case 'table': {
                const reference = token.header[0]?.text === 'Name' && token.header[1]?.text === 'Type'
                return h('div', { class: styles.viewport({ class: props.theme?.viewport }) }, [
                    h('table', { class: styles.table({ class: props.theme?.table }) }, [
                        h('thead', { class: styles.header({ class: props.theme?.header }) }, [methods.renderRow(token.header, reference)]),
                        h('tbody', token.rows.map((row: Tokens.TableCell[]) => methods.renderRow(row, reference))),
                    ]),
                ])
            }
            case 'codespan': return /^[\w-]+\??: /.test(token.text) ? methods.renderSignature(token) : h('code', { class: styles.inline({ class: props.theme?.inline }) }, token.text)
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
