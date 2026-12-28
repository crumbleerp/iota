# Iota identity

The Iota mark pairs ▢ (U+25A2, White Square with Rounded Corners) with the name Iota.
All four SVGs use outlined paths on transparent backgrounds.

| Surface | Logo | Symbol | Symbol color | Text color |
| --- | --- | --- | --- | --- |
| Dark | [Logo](../assets/logo.svg) | [Symbol](../assets/symbol.svg) | `#C4B4FF` | `#FFFFFF` |
| Light | [Logo](../assets/logo-light.svg) | [Symbol](../assets/symbol-light.svg) | `#8E51FF` | `#2B2B3B` |

The logo uses a 135 × 50 frame. The 23 × 23 symbol sits at the right edge of a
30 × 23 slot, leaving 13.64 units before the I. The symbol uses Unbounded Black
(900) and the wordmark uses Unbounded Medium (500) at 40 px with −3% tracking.

Scale the artwork uniformly. Use the standalone symbol for compact placements.

## Repository banner

The [animated banner](assets/header.webp) shows Iota controls in both themes.
Use the [2000 × 700 still](assets/header.png) for reduced motion.
The background uses Clarity’s BackgroundGlow GLSL shader at 92 seconds,
rendered at 2240 × 1560 and cropped from (100, 440). The color grade follows
Flow. Keep the original Crumble and xlsft credit at (48, 593).

Use `UICard` for the panels and `UIContainer` for the theme switch and
pagination. Place a `UISeparator` between those controls.
See [composition](identity/06-composition.md) for layout and timing.
