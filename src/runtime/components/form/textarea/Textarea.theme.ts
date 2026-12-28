import field from '../field/Field.theme.ts'

/** Leave the surface and accessories to Field and preserve the native resize area. */
export default {
    slots: { base: field.slots.base },
    compoundVariants: [
        { class: { base: 'p-0 rounded-none text-default outline-0 focus-visible:outline-0 bg-transparent dark:bg-transparent ring-0 focus-visible:ring-0' } },
        { autoresize: false, class: { base: 'pe-3 pb-3 mb-0' } },
    ],
}
