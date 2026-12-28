/** Separate adjacent portraits and raise interactive members without shifting the row. */
export default {
    spacing: {
        '3xs': 'avatar-overlap-4',
        '2xs': 'avatar-overlap-5',
        xs: 'avatar-overlap-6',
        sm: 'avatar-overlap-7',
        md: 'avatar-overlap-8',
        lg: 'avatar-overlap-9',
        xl: 'avatar-overlap-10',
        '2xl': 'avatar-overlap-11',
        '3xl': 'avatar-overlap-12',
    },
    root: 'avatar-stack isolate items-center align-middle',
    base: 'ring-0 -me-(--avatar-overlap) motion-safe:interact:avatar-lift motion-safe:has-focus-visible:avatar-lift motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-settle',
}
