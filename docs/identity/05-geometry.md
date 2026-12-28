# Geometry

The base radius is **0.375rem** (6 px at a 16 px root). `theme.css` sets `--ui-radius` once for both themes. Nuxt UI scales the rounded utilities from this value.

![Seven corners at a 16 px root, from 3 to 36 px](assets/geometry/radius.svg)

| Utility | Base multiple | At a 16 px root |
| --- | --- | --- |
| `rounded-xs` | 0.5 | 3 px |
| `rounded-sm` | 1 | 6 px |
| `rounded-md` | 1.5 | 9 px |
| `rounded-lg` | 2 | 12 px |
| `rounded-xl` | 3 | 18 px |
| `rounded-2xl` | 4 | 24 px |
| `rounded-3xl` | 6 | 36 px |

Start with `rounded-sm` for a compact frame. When nesting two frames, subtract the inset from the outer radius to keep the curves concentric. For example, a 12 px outer radius and a 6 px inset give a 6 px inner radius. Check that the shorter side still has a visible straight segment.
