# Iota color palette

**Aster** (Violet 400) is the primary accent. **Veil** (Violet 200) is the secondary color. Both themes use the same accents and status colors.

![Light palette on Linen](./assets/colors/light.svg)

![Dark palette on Soot](./assets/colors/dark.svg)

## Color values

Use Linen as the light background and Ivory for raised surfaces. In the dark theme, use Soot as the background and Charcoal for raised surfaces.

| Name | Role | Tailwind | CSS |
| --- | --- | --- | --- |
| Aster | Primary | `violet-400` | `oklch(70.2% 0.183 293.541)` |
| Veil | Secondary | `violet-200` | `oklch(89.4% 0.057 293.283)` |
| Linen | Light base | — | `oklch(96.8% 0.009 79)` |
| Ivory | Light surface | — | `oklch(99% 0.004 83)` |
| Soot | Dark base | — | `oklch(17% 0.005 63)` |
| Charcoal | Dark surface | — | `oklch(23% 0.006 67)` |
| Azure | Info | `blue-400` | `oklch(70.7% 0.165 254.624)` |
| Jade | Success | `emerald-400` | `oklch(76.5% 0.177 163.223)` |
| Marigold | Warning | `amber-400` | `oklch(82.8% 0.189 84.429)` |
| Poppy | Error | `rose-400` | `oklch(71.2% 0.194 13.428)` |
| Mist | Info tint | `blue-200` | `oklch(88.2% 0.059 254.128)` |
| Dew | Success tint | `emerald-200` | `oklch(90.5% 0.093 164.15)` |
| Butter | Warning tint | `amber-200` | `oklch(92.4% 0.12 95.746)` |
| Petal | Error tint | `rose-200` | `oklch(89.2% 0.058 10.001)` |

## Interface theme

theme.css gives each swatch a lowercase name. For example, Aster is available as `var(--color-aster)` and `bg-aster`. Use named colors for fixed artwork and Nuxt UI roles for layouts that switch themes.

| Tailwind classes | Light | Dark |
| --- | --- | --- |
| `bg-default text-default` | Linen with Soot | Soot with Ivory |
| `bg-elevated text-default` | Ivory with Soot | Charcoal with Ivory |
| `bg-primary text-soot` | Aster | Aster |
| `bg-secondary text-soot` | Veil | Veil |

The Nuxt configuration maps Nuxt UI roles to full Tailwind scales. Both brand roles use violet. The theme pins primary to 400 and secondary to 200. Stone supplies neutral steps for borders and muted text.

For status fills, use `bg-info`, `bg-success`, `bg-warning` or `bg-error`. Add `-200` for a tint. For example, `bg-success text-soot` uses Jade and `bg-success-200 text-soot` uses Dew. Keep Soot text on all ten colored fills in either theme.

## Design history

These studies show how the interface palette evolved. The historical swatches use the Iota mark for comparison. The palette above supersedes them.

### 07 · Color in motion

We held the shape, timing and Vermilion constant. Each row pairs the same 18-second loop with and without a fine layer of grain. The swatches show the original colors before their edges soften.

[Open the animated SVG comparison](assets/colors/07-liquid.svg)

![Four palettes in motion with smooth fields on the left and grain on the right](assets/colors/07-liquid.svg)

| Study | What changes around Vermilion |
| --- | --- |
| [07A · Ember](assets/colors/07A.svg) | Apricot and Saffron bring light into the deep red shadows. |
| [07B · Pulse](assets/colors/07B.svg) | Rose bridges the transition into Ultramarine and Ink. |
| [07C · Tide](assets/colors/07C.svg) | Peach separates the red from Lagoon and Midnight. |
| [07D · Ash](assets/colors/07D.svg) | Copper carries the red into Linen and Soot. |

[View a still frame](assets/colors/07-liquid.png)

### 08 · One accent at a time

We returned to the rounded swatches and warm backgrounds. Each row is a separate proposal. The logo sits on a light tint of the accent shown beside it.

![Three accent options paired with the same warm supporting colors on light and dark backgrounds](assets/colors/08.png)

[Open the vector sheet](assets/colors/08.svg)

We kept Vermilion in the smallest swatch. To make Silk and Shell, we held its hue at 32°, raised the lightness and reduced the chroma.

| Option | Accent in OKLCH | Light tint in OKLCH | Minimum contrast of accent against the four neutrals |
| --- | --- | --- | --- |
| 08A · Wisteria | `61% 0.217 292` | `81% 0.095 292` | 3.77∶1 |
| 08B · Azure | `61% 0.162 248` | `83% 0.085 248` | 3.47∶1 |
| 08C · Jade | `62% 0.135 161` | `85% 0.099 161` | 3.13∶1 |

The supporting colors stay the same in all three studies. Silk uses `oklch(92% 0.035 32)`, Shell uses `oklch(82% 0.098 32)` and Vermilion uses `oklch(64% 0.218 32)`.

### 09 · Warmer accents and status pairs

Starting from Wisteria at 292°, we moved toward warmer purples and pinks. Each row tests one accent against the same four status pairs. Vermilion now signals an error.

![Freesia, Orchid and Berry with two shades for each status on light and dark backgrounds](assets/colors/09.png)

[Open the vector sheet](assets/colors/09.svg)

| Study or status | Tint in OKLCH | Strong color in OKLCH |
| --- | --- | --- |
| 09A · Freesia | `82% 0.095 305` | `61% 0.213 305` |
| 09B · Orchid | `83% 0.100 327` | `61% 0.218 327` |
| 09C · Berry | `83% 0.093 350` | `62% 0.223 350` |
| Info | `87% 0.063 246` | `60% 0.150 246` |
| Success | `88% 0.086 155` | `60% 0.147 155` |
| Warning | `86% 0.099 67` | `65% 0.140 67` |
| Error | `87% 0.066 32` | `64% 0.218 32` |

Each strong status color reaches 3∶1 against all four neutrals. Contrast against its own tint falls below 3∶1, so the labels use Soot.

### 10 · From sky blue to aqua

We kept Freesia as a reference and moved the new accents from blue toward green. Each swatch carries its OKLCH value. The four status pairs and the warm neutrals stay fixed across both themes.

![Freesia beside four blue and turquoise studies with labeled OKLCH values on both themes](assets/colors/10.png)

[Open the full vector sheet](assets/colors/10.svg)

| Study | Tint | Accent | Lowest accent contrast on the four neutrals |
| --- | --- | --- | --- |
| 09A · Freesia | `oklch(82% 0.095 305)` | `oklch(61% 0.213 305)` | 3.82∶1 |
| 10A · Sky | `oklch(82% 0.100 239)` | `oklch(62% 0.139 239)` | 3.28∶1 |
| 10B · Cyan | `oklch(83% 0.124 219)` | `oklch(63% 0.112 219)` | 3.10∶1 |
| 10C · Lagoon | `oklch(84% 0.134 198)` | `oklch(63% 0.106 198)` | 3.06∶1 |
| 10D · Aqua | `oklch(84% 0.140 178)` | `oklch(62% 0.112 178)` | 3.13∶1 |

Sky sits close to Info and Aqua approaches Success. Cyan and Lagoon leave more room between the brand and those status colors.

### 11 · Checking label contrast

We compared each fill with all four neutrals and picked the text color with the highest contrast. The darker status colors needed Ivory. The brighter ones worked better with Soot.

![Two sets of status fills with text colors and contrast ratios](assets/colors/11.png)

### 12 · Brighter accents

We raised the lightness of the blues and cyans. The stronger yellow made Warning easier to distinguish from Error. We kept Air, Pool and Ice for the next comparison.

![Three lighter accent pairs beside brighter status colors](assets/colors/12.png)

### 13 · Tailwind status pairs

We first used **100 and 400** for every status in both themes. The first step gives a light tint and the second gives a stronger fill. At this stage we were still comparing blue and cyan accents.

![Blue, Emerald, Amber and Rose at steps 100 and 400, with OKLCH values, text colors and contrast ratios](assets/colors/13-pairs.png)

[Open the vector sheet](assets/colors/13-pairs.svg)

| Status | Tint | Strong fill | Text | Contrast on 100 / 400 |
| --- | --- | --- | --- | --- |
| Info | blue-100 | blue-400 | Soot | 15.68 / 7.25 |
| Success | emerald-100 | emerald-400 | Soot | 16.84 / 9.87 |
| Warning | amber-100 | amber-400 | Soot | 17.17 / 11.10 |
| Error | rose-100 | rose-400 | Soot | 15.93 / 6.68 |

The sheet uses OKLCH values from Tailwind CSS 4.3.5 in the UI kit. Ratios compare the text with the rendered 8-bit sRGB fill. Use Ivory on Soot and Charcoal, and Soot on Linen and Ivory.

### Freesia

Freesia stays distinct from both Blue for information and Emerald for success. The same pair works on the light and dark backgrounds.

![Freesia and its tint with the four status pairs and warm neutrals in both themes](assets/colors/14-freesia.png)

[Open the vector palette](assets/colors/14-freesia.svg)

| Fill | OKLCH | Text | Contrast |
| --- | --- | --- | --- |
| Freesia | `oklch(61% 0.213 305)` | Soot | 4.57∶1 |
| Freesia tint | `oklch(82% 0.095 305)` | Soot | 10.64∶1 |

### 15 · Freesia lightness test

We kept Freesia tint fixed and compared the original accent with two lighter versions and two Tailwind references. Purple 400 is only half a degree away in hue, but its OKLCH lightness is 10.4 percentage points higher.

![Freesia tint paired with five accents on Linen and Soot](assets/colors/15.png)

[Open the vector comparison](assets/colors/15.svg)

15A changes only lightness, from 61% to 66%. Contrast with Soot text rises from 4.57∶1 to 5.58∶1. Contrast with the surrounding Linen drops to 3.13∶1. The lighter samples fall below 3∶1 against Linen. Ratios use the displayed sRGB swatches, with out-of-range channels clipped. We kept Freesia for the next comparison.

### 16 · Violet 100 and 400

We tried the same Tailwind steps as the four status pairs. Violet 100 is much lighter than Freesia tint. Violet 400 leans closer to blue than Purple 400.

![Freesia, study 15C and Violet 100 and 400 alongside the four status pairs on Linen and Soot](assets/colors/16.png)

[Open the vector comparison](assets/colors/16.svg)

| Fill | OKLCH | Soot text | Against Linen |
| --- | --- | --- | --- |
| violet-100 | `oklch(94.3% 0.029 294.588)` | 16.11∶1 | 1.08∶1 |
| violet-400 | `oklch(70.2% 0.183 293.541)` | 6.71∶1 | 2.60∶1 |

In the sRGB preview, both fills support Soot text. Violet 100 blends into Linen, so it works best as a subtle background where the edge carries no information. This was the first violet pair we used in the UI kit.

### 17 · Moving the tints to 200

We kept the 400 fills and moved Veil, Mist, Dew, Butter and Petal from 100 to 200. The tints carry more of the hue on Linen, and the ripple changes brightness less on press. The names and neutral pairs stay the same.

![The same five fills with their original 100 tints on the left and current 200 tints on the right](assets/colors/17-tints.png)

[Compare the ripples at 60 fps](assets/colors/17-tints.mp4) · [Animated SVG](assets/colors/17-tints.svg)
