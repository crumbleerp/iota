import { tv } from '@nuxt/ui/utils/tv'

/** Prose inherits the surrounding text color and uses elevated code surfaces. */
export default tv({
    slots: {
        root: 'grid min-w-0 grid-cols-1 gap-4 wrap-anywhere leading-relaxed',
        heading: 'mt-6 font-semibold leading-tight tracking-tight first:mt-0',
        link: 'cursor-pointer outline-hidden transition-opacity interact:opacity-50 motion-reduce:transition-none text-default underline underline-offset-4',
        inline: 'box-decoration-clone rounded bg-elevated px-1 py-0.5 font-cousine text-sm',
        block: 'relative min-w-0',
        copy: 'absolute top-2.5 end-2.5',
        pre: 'outline-hidden interact:border-current/40 overflow-x-auto rounded-lg border border-default bg-elevated p-4 pe-14 text-sm leading-relaxed',
        code: 'markdown-code font-cousine',
        quote: '',
        mark: '',
        list: 'ps-5 space-y-1',
        image: 'max-w-full rounded-lg border border-default',
        viewport: 'outline-hidden interact:border-current/40 overflow-x-auto rounded-xl border border-default bg-default',
        signature: 'markdown-code font-cousine text-sm whitespace-pre-wrap wrap-anywhere',
        summary: 'cursor-pointer text-muted hover:text-default font-cousine text-sm',
        keyColumn: 'w-px whitespace-nowrap align-top',
        typeColumn: 'min-w-56 align-top',
        table: 'w-full wrap-normal border-collapse text-start text-sm leading-5 tabular-nums',
        header: 'bg-elevated text-default',
        row: 'border-t border-default',
        cell: 'px-4 py-3 text-start sm:px-5',
        rule: '',
    },
    variants: {
        header: { true: { cell: 'py-2.5 font-medium' } },
        depth: {
            1: { heading: 'text-3xl' }, 2: { heading: 'text-2xl' }, 3: { heading: 'text-xl' },
            4: { heading: 'text-base' }, 5: { heading: 'text-sm' }, 6: { heading: 'text-xs' },
        },
        ordered: { true: { list: 'list-decimal' }, false: { list: 'list-disc' } },
    },
})
