import core from 'highlight.js/lib/core'
import bash from 'highlight.js/lib/languages/bash'
import css from 'highlight.js/lib/languages/css'
import javascript from 'highlight.js/lib/languages/javascript'
import json from 'highlight.js/lib/languages/json'
import typescript from 'highlight.js/lib/languages/typescript'
import xml from 'highlight.js/lib/languages/xml'

/** Only load the grammars used by the kit and its examples. */
export const MARKDOWN_HIGHLIGHT = core.newInstance()
MARKDOWN_HIGHLIGHT.registerLanguage('javascript', javascript)
MARKDOWN_HIGHLIGHT.registerLanguage('typescript', typescript)
MARKDOWN_HIGHLIGHT.registerLanguage('xml', xml)
MARKDOWN_HIGHLIGHT.registerLanguage('css', css)
MARKDOWN_HIGHLIGHT.registerLanguage('json', json)
MARKDOWN_HIGHLIGHT.registerLanguage('bash', bash)
MARKDOWN_HIGHLIGHT.registerAliases('vue', { languageName: 'xml' })
