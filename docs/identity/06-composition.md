# Banner composition

![Iota components in dark mode](../assets/header.png)

At 1400 × 490, use 42 px of outer padding and 16 px gaps. The left column
holds the [wordmark](03-spacing.md), headline, description and author credit.
The five soft cards share two rows.

| Row | Height | Contents |
| --- | ---: | --- |
| Top | 270 px | Record player spanning two columns, notification settings |
| Bottom | 120 px | Workspace members, export progress, appearance switch |

The [animation](../assets/header.webp) loops over 400 frames at 50 fps.
The [Nuxt scene](../banner/) switches tracks at 1.2 and 5.4 seconds.
Crossfade to light mode at 2.08 seconds and back to dark at 6.58 seconds.
Both fades run linearly for 280 ms. Use the first frame for reduced motion.
