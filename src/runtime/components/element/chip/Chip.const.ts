/** Duration of one liquid cycle in milliseconds. */
export const CHIP_DURATION = 2800

/** Evenly spaced directions shared by all liquid dots. */
export const CHIP_SAMPLES = Array.from({ length: 40 }, (_, index) => {
    const angle = index * Math.PI / 20
    return { angle, x: Math.cos(angle), y: Math.sin(angle) }
})

/** Chip sizes shown in Storybook. */
export const CHIP_SIZES = ['3xs', '2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'] as const

/** Chip positions shown in Storybook. */
export const CHIP_POSITIONS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'] as const
