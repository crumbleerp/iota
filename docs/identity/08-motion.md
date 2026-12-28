# Motion

## Primary easing

**Settle** (study 03) is the primary motion curve. A short buildup leads into a quick movement. The object passes its target once and settles back into place.

![A circle moving in sync with the selected easing curve at normal speed and one-third speed](assets/motion/motion-03.svg)

[Animated SVG](assets/motion/motion-03.svg)

Time runs horizontally. Vertical position shows progress toward the target. At about 80% of the duration, the object reaches 102.73% of the distance. For a 100 px move, allow 3 px beyond the endpoint. The return is already part of the curve.

## Implementation

theme.css defines `--ease-settle` as `cubic-bezier(0.48, 0.04, 0.12, 1.22)` and makes it the default for Tailwind transitions. Use `ease-settle` to select it explicitly.

- For movement, start with `motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-settle`. The study uses 300 ms. Adjust duration to the action and distance.
- For an icon, keep the frame stationary. Animate the part that explains the state change. Check both directions and reverse the transition mid-flight to catch jumps.
- Use `ease-linear` for a pure fade or color change. Keep the final state legible with reduced motion enabled.
- Preview at delivery size and check the overshoot against clipping boundaries. Loop only in demonstrations.

## Reordering

Start dragging after 5 px of movement along the list axis. Move the original row and any open content with the pointer. Keep the existing surface and suppress activation on release. When the leading edge crosses the midpoint of a neighbour, move that neighbour into the available space with Settle. On release or cancellation, measure the current visual positions and settle each row into its final position over 280 ms. Keep text sharp and preserve the active value. Reduced motion skips the settling animation.

## Ripple and loading

[Animated SVG](assets/motion/motion-hq.svg)

The upper row shows the full press. The lower row isolates the same transition at a larger scale. Both rows play in sync.

![Deploy with a rounded ripple, blurred label fade and rotating Vadivam loader](assets/motion/press.gif)

Use Soot with a Charcoal ripple on Linen and Ivory with a Linen ripple on Soot. The animation repeats at 0.44× speed.

Use one solid rounded square with a corner radius of 37.5% of its side. Center it at the click position or the button center for keyboard activation. Clip it inside the button, behind the label and loader. Scale its half-width to the distance to the farthest corner. Use Settle for expansion and fade the fill only at the end.

### Ripple colors

![Seven button fills and their ripple colors on both themes](assets/motion/settle-press.gif)

[Animated SVG](assets/motion/ripple-colors.svg) · [Try all seven button colors](assets/motion/settle-press.html)

Choose the ripple from the actual [button fill](04-colors.md#color-values) in either theme. Keep the foreground unchanged.

| Button | Ripple | Label and loader |
| --- | --- | --- |
| Soot | Charcoal | Ivory |
| Ivory | Linen | Soot |
| Aster | Veil | Soot |
| Azure | Mist | Soot |
| Jade | Dew | Soot |
| Marigold | Butter | Soot |
| Poppy | Petal | Soot |

### State transitions

Use the shared blur transition in `components/element/transition` for content swaps. Use `<UITransition variant="blur">` for text and `variant="bubble"` for surfaces. Add `group` and stable keys for lists. Measured animations use the same filter values through `BLUR`. Keep backdrop filters separate.

Collapsible moves its panel over 280 ms with Settle. Start the 170 ms fade 65 ms into opening so the first visible text is still blurred. Match the fade contours to the content’s corner radius. Keep a 24 px feather on the moving edge until 135 ms, then clear it over 100 ms. On close, start fading immediately and soften the edge within 65 ms. When the direction changes, continue from the current height, opacity and blur. Skip the initial animation on mount.

![Label and spinner without the button or ripple, at normal and reduced speed](assets/motion/state.gif)

Keep the control and its hit area fixed. Place the outgoing and incoming content at the same center. As the old label fades, increase its blur from 0 to 2 px. Bring the new glyph into focus from 1.5 px to 0 as it appears. Reverse the effect on completion. Keep backgrounds, focus rings and neighboring content sharp throughout.

Use Settle for the incoming scale and a smooth fade for opacity and blur. A rotating indicator keeps a constant angular speed once visible. Apply this transition when one piece of content replaces another in the same space.

#### Button example

The following timings are a prototype. Start the action immediately. Keep the button width and accessible name stable, mark it busy while pending and prevent repeated submissions.

| Time from activation | Motion |
| --- | --- |
| 0–420 ms | Expand the ripple. Fade it out from 310 to 540 ms. |
| 150–330 ms | Fade the label out only if the action is still pending. Skip the loader for fast responses. |
| 190–360 ms | Fade in the centered `vadivam:loader-circle`. Scale from 76% to 100% over 210 ms with Settle. Rotate linearly once per 820 ms. |
| On completion | Fade the loader out over 140 ms. After 32 ms, fade the label in over 160 ms. Reverse from the current opacity if interrupted. |

The demo simulates a 1.35 s request. In the product, completion follows the actual operation. With reduced motion, omit the wave, blur, rotation and scaling. Keep the opacity transition and communicate the pending state to assistive technology.

## Determinate progress

### Starting from zero

Start with a continuous track. Fade in the target color from transparent and open the gap from 0 to 4 px as the fill advances. Both follow Settle over 300 ms. Read the frames from top to bottom at 60 fps. The detail column magnifies the starting edge 4×.

**0% to 25%**

![The first password check fills a quarter of the track in rose with a gradual gap](assets/motion/progress-0-25.png)

**0% to 100%**

![All four password checks pass at once and the green fill settles flush with the track](assets/motion/progress-0-100.png)

### Finishing from 75%

In Password Strength, meeting the fourth requirement moves the fill from 75% to 100%. Animate position and color together over 300 ms with Settle. Fade the remaining track over 220 ms so it disappears before it shrinks to a dot. Keep the starting edge covered throughout the overshoot.

Read from top to bottom at 60 fps. The first row shows the initial state. The right column magnifies the end of the track 4×. The visible fill reaches the edge around 200 ms and stays flush as the motion settles.

![Progress changing from blue at 75% to green at 100%, sampled every 16.7 ms](assets/motion/progress-75-100.png)

## Indeterminate progress

Use Liquid when work has started and the total is unknown. Omit the value on `UIProgress` and provide an accessible label. Once a total is available, pass `modelValue` and `max` to show measured progress.

Keep the fill and the remaining track straight, with a 4 px gap wherever they meet. In Liquid mode the gap follows both ends of the moving segment.

The segment rests at 18% of the track. The leading edge travels for 640 ms with Settle. The trailing edge follows 160 ms later, stretching the segment before it gathers at the opposite end. Both edges exchange roles for the return trip. A full cycle takes 1600 ms. Keep both endpoints flush with the track. Reduced motion holds a centered segment.

Check the same animation in horizontal and vertical layouts.

## Anchored overlays

Popover / Anchor shows how a small surface grows from its anchor. Popover, Tooltip, Dropdown and floating Menu branches share the `.overlay-popup` timeline. Keep motion rules on this shared surface. Dialogs expand from the center. Drawers slide in from the viewport edge. [Dragging the handle](#drawer) keeps the panel at full size.

Keep the panel at its final layout size. Animate the bounds of a separate surface behind the content so the text keeps its size and line breaks. Animate away from the trigger on the side selected after checking available space. Mirror the movement above the trigger, rotate it for left and right placement, and skip translation for a centered panel. The timings below show bottom placement. The border and shadow follow the surface throughout the expansion.

| Time | Motion |
| --- | --- |
| 0–165 ms | Fade the 16 px circle in from zero opacity and reduce its blur from 2 px to zero. |
| 60–285 ms | Expand the circle to the panel bounds with Settle. Let it grow slightly past the target and settle back. |
| 0–360 ms | Start 4 px above the resting position, drop 2 px past it and return with Settle. |
| 100–360 ms | Ease the corner radius from 44 px to the panel radius. The delay keeps the surface round through the first burst of movement. |
| 175–345 ms | Fade the content in at full size. Reduce blur from 1.5 px to zero as in the [button transition](#state-transitions). |
| 185–360 ms | Keep the flat arrow hidden until the edge reaches it. As the panel reaches full width, bend the edge toward the trigger with `ease-in-out`. Clip only the arrow wrapper and keep the panel overflow visible. |

On close, retract the arrow in the first 75 ms and hide its flat stroke before the panel contracts. Fade the content back into a 1.5 px blur over 75 ms and round the corners. After 75 ms, contract the surface toward the same 16 px circle over 225 ms. From 130 to 350 ms, fade the surface to zero opacity and increase blur to 2 px. Unmount at 360 ms. Keep the last pointer position until the panel unmounts. If the pointer returns mid-transition, reverse the bounds from their current size.

With reduced motion, show the panel immediately at its resting position. The shared styles define the timing and geometry.

### Frame check

Read left to right, then top to bottom. Each sheet samples the browser animation every 16.7 ms at 60 fps. The labels show elapsed time rounded to the nearest millisecond. These earlier frame studies predate the shared 360 ms timeline. Use the table above for current timings.

**Light**

![Light Popover anchored to Revision 42, expanding from a circle as the text comes into focus over 20 frames](assets/motion/popover-light.png)

**Dark**

![Dark Popover anchored to Revision 42, showing the same expansion, border and settling motion over 20 frames](assets/motion/popover-dark.png)

### Tooltip timing

Tooltip / Default shares the initial travel distance with Popover and Dropdown. With the default 8 px offset, starting 4 px above the resting position leaves a visible 4 px gap between the button and the circle. The earlier tooltip studies below show the original timing. Use the shared opening and closing sequence above for both hover and keyboard focus.

The sheets sample each direction at 60 fps. Time starts with the animation, excluding the hover delay. The last frame in each sheet shows the settled state.

**Light theme / opening**

![Refresh revisions tooltip opening in the light theme at 60 fps](assets/motion/tooltip-light-open.png)

**Light theme / closing**

![Refresh revisions tooltip closing in the light theme at 60 fps](assets/motion/tooltip-light-close.png)

**Dark theme / opening**

![Refresh revisions tooltip opening in the dark theme at 60 fps](assets/motion/tooltip-dark-open.png)

**Dark theme / closing**

![Refresh revisions tooltip closing in the dark theme at 60 fps](assets/motion/tooltip-dark-close.png)

### Dialog

Dialog / Default expands from a 16 px circle at the center of the panel. Use the same `--ease-settle` curve and 1 px border as Popover. Start 4 px above the resting position, pass it by 2 px and settle at 300 ms. Keep the text at its final size as it fades into focus.

The shell briefly grows wider than the content. Fade in the dividers from 225 to 300 ms, once the edges align. On close, fade them out in the first 75 ms before the shell contracts. Reduced motion shows the final panel immediately.

The default dialog is sampled at 60 fps. Read each row from left to right. The last frame shows the resting state.

**Opening**

![Dialog expanding from its center and revealing the divider after the bounce](assets/motion/dialog.png)

**Closing**

![Dialog hiding its divider and contracting to the center](assets/motion/dialog-close.png)

### Drawer

Drawer / Default opens in a single 380 ms pass on `--ease-settle`. The two corners along the handle edge follow the hidden fraction of the panel. Measure travel along the opening axis using the panel height for vertical drawers and width for horizontal drawers. Interpolate from Dialog’s `rounded-xl` (18 px by default) to 56 px. Keep both axes of each corner equal.

For a drawer without snap points, the same position gives the same radius during opening, dragging, reversal and dismissal. Holding the handle still leaves the radius unchanged. At half travel the default radius is 37 px. Clamp the radius at 18 px during the rebound past the open position.

Fade the content in from 1.5 px blur over 155 ms starting at 190 ms. On backdrop dismissal, ease the panel out over 280 ms with `ease-in-out` so it stays offscreen after crossing the edge.

For a drawer without snap points, pulling the handle beyond its open position meets increasing resistance, with a 24 px limit. On release, use `--drawer-rebound` for 340 ms. The panel travels about 8.5% past its resting point before settling. A 36 px pull gives roughly 3 px of rebound. Let Vaul handle dismissal without a rebound. Escape and programmatic dismissal also use the native slide.

Use the handle in place of a close icon. Provide a visible action in the footer when dismissal is disabled. A blocked backdrop press or Escape nudges the panel along its opening axis and briefly brightens the handle. Both effects last 320 ms and respect reduced motion.

## Design history

![Three easing curves compared over the same distance with synchronized time and progress guides](assets/motion/motion-xy.svg)

[Animated comparison SVG](assets/motion/motion-xy.svg)

01 starts quickly and slows over a long distance. 02 accelerates later and stops at the target. We chose 03 for its quick acceleration and small, single return. Each run lasts 300 ms and repeats at one-third speed for inspection.
