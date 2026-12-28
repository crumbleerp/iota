import global from '../../../ui.theme.ts'
import field from '../field/Field.theme.ts'

const slots = {
    content: global.overlay.popup,
    arrow: global.overlay.arrow,
    leading: [field.slots.leading, 'shrink-0 p-0'],
    trailing: [field.slots.trailing, 'ms-auto shrink-0 cursor-pointer p-0'],
    leadingIcon: field.slots.leadingIcon,
    trailingIcon: 'text-default transition-transform duration-300 ease-settle motion-reduce:transition-none',
    item: 'cursor-pointer p-0 before:hidden',
    itemLabel: 'w-full',
    empty: 'text-muted',
}
const reset = 'ring-0 focus-visible:ring-0 outline-none focus-visible:outline-none focus:outline-none hover:bg-transparent focus:bg-transparent disabled:bg-transparent'
const metrics = Object.entries(global.variants.size).map(([size, styles]) => ({ size, class: { base: styles.base } }))

/** Style the button trigger with the Field border and shared floating surface. */
export default {
    slots: {
        ...slots,
        base: [field.slots.root, 'cursor-pointer'],
        placeholder: 'min-w-0 flex-1 text-default/65',
        value: 'min-w-0 flex-1 text-default',
    },
    variants: { fieldGroup: global.join },
    compoundVariants: [
        ...field.compoundVariants.flatMap(({ class: styles, ...conditions }) =>
            'root' in styles ? [{ ...conditions, class: { base: styles.root } }] : []),
        ...metrics,
        { class: { item: 'p-0' } },
        { class: { base: 'rounded-(--control-radius) ring-0 focus-visible:ring-0 focus-visible:outline-none outline-none', leading: 'p-0', trailing: 'p-0' } },
        ...global.fields.map(({ color }) => ({ color, class: { base: 'data-[state=open]:border-current data-[state=open]:text-(color:--field-focus)' } })),
    ],
}

/** Apply the same surface and Field layout to inline editing and tags. */
export const inputMenu = {
    slots: {
        ...slots,
        root: field.slots.root,
        tagsItem: 'max-w-full bg-transparent p-0 ring-0',
        tagsItemDelete: 'hidden',
        tagsInput: 'min-w-6 flex-1 text-default outline-none not-first:placeholder:text-transparent',
    },
    variants: field.variants,
    compoundVariants: [
        { class: { item: 'p-0' } },
        ...field.compoundVariants.map(variant => 'base' in variant.class ? { ...variant, multiple: false } : variant),
        { multiple: true, class: { base: 'rounded-(--control-radius) ring-0 has-focus-visible:ring-0 has-focus-visible:outline-none outline-none focus-visible:outline-none p-0', trailing: 'p-0', leading: 'p-0' } },
        { multiple: false, class: { base: [reset, 'w-full min-w-0 flex-1 gap-1 rounded-none bg-transparent p-0 text-default placeholder:text-muted'], leading: 'p-0', trailing: 'p-0' } },
    ],
}
