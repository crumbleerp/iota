# Banner composition

![Iota components in dark mode](../assets/header.png)

Keep the [wordmark](03-spacing.md) and description centered above the
notifications card. Arrange eight cards and one container in five columns. Step the outer
columns up to leave room for the credit below the workspace controls.

| Column | Top at 1400 × 490 | Contents |
| --- | ---: | --- |
| Left | 85 px | Workspace, search and shortcut |
| Inner left | 143 px | Appearance, opacity and grid settings |
| Center | 173 px | Notification switches and save feedback |
| Inner right | 143 px | Export progress and format |
| Right | 85 px | Layers, color mode and pagination |

The [animation](../assets/header.webp) loops over 400 frames at 50 fps.
Light mode expands from the theme switch at 2.08 seconds and recedes at
6.16 seconds. The [Nuxt scene](../banner/) keeps both sets of controls
moving throughout the transition. Keep the [shader, logo and credit](../brand.md#repository-banner)
fixed. Use the first frame when reduced motion is requested.
