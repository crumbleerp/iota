# Banner composition

![Iota components in dark mode](../assets/header.png)

Keep the [wordmark](03-spacing.md) and description centered above the
notifications card. Arrange nine cards in five columns. Step the outer
columns up to leave room for the credit below the workspace controls.

| Column | Top at 1400 × 490 | Contents |
| --- | ---: | --- |
| Left | 85 px | Workspace, search and shortcut |
| Inner left | 143 px | Appearance, opacity and grid settings |
| Center | 173 px | Notification switches and save feedback |
| Inner right | 143 px | Export progress and format |
| Right | 85 px | Layers, color mode and pagination |

The [animation](../assets/header.gif) loops over 80 frames at 80 ms per frame.
Light mode expands from the theme switch at frame 24. Dark mode returns
from the same point at frame 64. Keep the [shader, logo and credit](../brand.md#repository-banner)
fixed throughout. Use the first frame when reduced motion is requested.
