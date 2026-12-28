# Iconography

## Static

[![100 original Vadivam icons in a 10 × 10 grid](assets/icons/vadivam-grid.svg)](assets/icons/vadivam-grid.svg)

## Motion

[![208 motion icons in alphabetical order, each with its own timeline](assets/icons/motion.gif)](assets/icons/motion.gif)

[Open the full-size GIF](assets/icons/motion.gif) / [Named states](#named-states)

The grid reads left to right, top to bottom. This snapshot includes **90 one-shot icons** and **118 icons with 366 named states**. Each label is the name to pass to `UIIcon`.

A single bar tracks a one-shot action. On a segmented timeline, the short bar plays the gesture for the next pose and the longer bar holds that pose. Aster marks progress. Looping states show three cycles in the preview. In the application they keep running until the state changes.

## Usage

Use UIIcon for all three behaviors. The icon component handles name resolution, typed props and the static fallback. [Animator](https://github.com/xlsft/animator) owns SVG playback, SSR poses and offline GIF rendering. Icons are decorative by default. Set `label` when an icon conveys information on its own. Give a standalone UIIcon a `label` and `@click` to render a native button with keyboard activation, ripple and playback. Inside UIButton, put the action on the button itself. Nested icon handlers are ignored. For an icon-only UIButton, name the button with `aria-label` and leave the icon decorative. Pass a short name by default. The component resolves the name before rendering.

| Name | Result |
| --- | --- |
| `play` or `pause` | Static Vadivam glyphs for separate controls |
| `play-pause` | Shows play when paused and pause during playback |
| `calendar` | Use `confirmed` for a saved date or `unavailable` for a blocked date |
| `refresh` | Use `refreshing` while fetching, then `refreshed` or `failed`. Call `play()` for one turn. |
| `folder` or `vadivam:folder` | Local stateful folder controlled by `active` |
| `lucide:folder` | Static Lucide icon via NuxtIcon, even when a local folder exists |

### Named states

Choose a state when the application knows the result. An omitted `state` uses the icon’s JSON default. An explicit state takes priority over `active`. Use one prop at a time. The parent owns the value, including errors and retries. A running icon never reports success on its own.

```vue
<script setup lang="ts">
    const sync = ref<UI.Icon.State<'folder-sync'>>()
</script>

<template>
    <UIIcon name="folder-sync" :state="sync" />
    <UIIcon name="vadivam:wifi" state="weak" />
    <UIIcon name="square" state="mixed" />
</template>
```

Set `sync.value` to `syncing` while the request is pending. Resolve it to `synced` or `failed`. Clear it to restore `idle`. The loop follows the request lifetime. Provide a text status for assistive technology and reduced motion. For a mixed checkbox, set the native input’s indeterminate property too.

| Icon | Accepted states | Default | `active=true` |
| --- | --- | --- | --- |
| `activity` | `idle`, `live`, `paused` | `idle` | — |
| `alarm-clock` | `on`, `ringing`, `off` | `on` | `off` |
| `bell` | `enabled`, `ringing`, `muted` | `enabled` | — |
| `bell-dot` | `unread`, `read` | `unread` | `read` |
| `bluetooth` | `idle`, `searching`, `connected`, `off` | `idle` | `connected` |
| `bookmark` | `unsaved`, `saved` | `unsaved` | `saved` |
| `bug-play-stop` | `idle`, `running` | `idle` | `running` |
| `calendar` | `idle`, `confirmed`, `unavailable` | `idle` | `confirmed` |
| `calendar-sync` | `idle`, `syncing`, `synced`, `failed` | `idle` | — |
| `camera` | `on`, `off`, `blocked` | `on` | `off` |
| `captions` | `on`, `off` | `on` | `off` |
| `case-lower-upper` | `lower`, `upper` | `lower` | `upper` |
| `chevron` | `right`, `down`, `left`, `up` | `right` | `down` |
| `chevrons-up-down` | `expand-all`, `collapse-all` | `expand-all` | `collapse-all` |
| `circle` | `clear`, `selected` | `clear` | `selected` |
| `circle-play-pause` | `play`, `buffering`, `pause`, `stop` | `play` | `pause` |
| `circle-plus-minus`, `square-plus-minus` | `plus`, `minus` | `plus` | `minus` |
| `clipboard`, `database`, `file`, `shield`, `user` | `pending`, `verified`, `failed` | `pending` | `verified` |
| `clipboard-paste` | `idle`, `pasted`, `failed` | `idle` | — |
| `clock` | `idle`, `running` | `idle` | — |
| `cloud-sync` | `idle`, `syncing`, `synced`, `failed` | `idle` | — |
| `columns-rows` | `columns`, `rows` | `columns` | `rows` |
| `copy` | `idle`, `copied`, `failed` | `idle` | — |
| `copy-check` | `copied`, `idle`, `failed` | `copied` | — |
| `credit-card` | `idle`, `checking`, `verified`, `failed` | `idle` | `verified` |
| `database-arrow-down`, `download`, `file-down`, `hard-drive-download` | `idle`, `downloading`, `done`, `failed` | `idle` | — |
| `database-arrow-up`, `file-up`, `hard-drive-upload`, `upload` | `idle`, `uploading`, `done`, `failed` | `idle` | — |
| `database-backup` | `idle`, `backing-up`, `saved`, `failed` | `idle` | — |
| `expand-shrink` | `expand`, `shrink` | `expand` | `shrink` |
| `eye` | `visible`, `hidden` | `visible` | `hidden` |
| `file-search` | `idle`, `searching`, `found`, `empty`, `failed` | `idle` | — |
| `fingerprint-pattern`, `scan-face` | `idle`, `scanning`, `verified`, `failed` | `idle` | — |
| `flag` | `on`, `off` | `on` | `off` |
| `folder`, `package` | `closed`, `open` | `closed` | `open` |
| `folder-search` | `idle`, `searching`, `found`, `empty`, `failed` | `idle` | — |
| `folder-sync`, `wifi-sync` | `idle`, `syncing`, `synced`, `failed` | `idle` | — |
| `funnel` | `filter`, `clear` | `filter` | `clear` |
| `gauge` | `low`, `mid`, `high` | `mid` | — |
| `git-merge` | `idle`, `merging`, `merged`, `conflict` | `idle` | — |
| `git-pull-request` | `draft`, `ready`, `merged`, `closed` | `draft` | `ready` |
| `git-pull-request-create` | `idle`, `creating`, `created`, `failed` | `idle` | — |
| `globe` | `public`, `private` | `public` | `private` |
| `group-ungroup` | `separate`, `grouped` | `separate` | `grouped` |
| `image` | `visible`, `hidden`, `loading`, `failed` | `visible` | `hidden` |
| `layers-front-back` | `front`, `back` | `front` | `back` |
| `lightbulb` | `on`, `off` | `on` | `off` |
| `link` | `linked`, `connecting`, `broken` | `linked` | `broken` |
| `list-chevrons-up-down` | `expand-all`, `collapse-all` | `expand-all` | `collapse-all` |
| `list-grid` | `list`, `grid` | `list` | `grid` |
| `list-plus-minus` | `plus`, `minus` | `plus` | `minus` |
| `locate` | `idle`, `locating`, `fixed`, `unavailable` | `idle` | `fixed` |
| `lock`, `lock-keyhole` | `locked`, `unlocking`, `unlocked`, `failed` | `locked` | `unlocked` |
| `log-in`, `log-out` | `idle`, `pending`, `done`, `failed` | `idle` | — |
| `mail` | `closed`, `open`, `unread` | `closed` | `open` |
| `map-pin` | `idle`, `checking`, `verified`, `failed` | `idle` | `verified` |
| `maximize-minimize` | `windowed`, `fullscreen` | `windowed` | `fullscreen` |
| `menu` | `menu`, `close` | `menu` | `close` |
| `message-circle` | `on`, `off` | `on` | `off` |
| `mic` | `on`, `off`, `blocked` | `on` | `off` |
| `monitor-play-pause` | `play`, `pause`, `stop` | `play` | `pause` |
| `network` | `online`, `connecting`, `offline`, `failed` | `online` | — |
| `package-check` | `checking`, `verified`, `failed` | `checking` | — |
| `panel-bottom` | `short`, `tall` | `short` | `tall` |
| `panel-left` | `narrow`, `wide` | `narrow` | `wide` |
| `panel-right` | `narrow`, `wide` | `narrow` | `wide` |
| `panel-top` | `short`, `tall` | `short` | `tall` |
| `pin` | `off`, `on` | `off` | `on` |
| `play-pause` | `play`, `pause` | `play` | `pause` |
| `plug-unplug` | `connected`, `connecting`, `unplugged`, `failed` | `connected` | `unplugged` |
| `plus-minus` | `collapsed`, `expanded` | `collapsed` | `expanded` |
| `power` | `on`, `starting`, `stopping`, `off`, `failed` | `on` | `off` |
| `radar` | `idle`, `scanning`, `detected` | `idle` | — |
| `refresh` | `idle`, `refreshing`, `refreshed`, `failed` | `idle` | — |
| `repeat` | `all`, `one`, `off` | `all` | `one` |
| `rocket` | `idle`, `launching`, `deployed`, `failed` | `idle` | — |
| `save` | `idle`, `saving`, `saved`, `failed` | `idle` | `saved` |
| `save-all` | `idle`, `saving`, `saved`, `failed` | `idle` | — |
| `scan-line` | `idle`, `scanning`, `matched`, `failed` | `idle` | — |
| `scan-qr-code` | `idle`, `scanning`, `matched`, `failed` | `idle` | — |
| `screen-share` | `on`, `off`, `blocked` | `on` | `off` |
| `search` | `idle`, `searching`, `found`, `empty`, `failed` | `idle` | — |
| `send` | `idle`, `sending`, `sent`, `failed` | `idle` | — |
| `server` | `online`, `starting`, `offline`, `failed` | `online` | `offline` |
| `sort-01-10`, `sort-asc-desc`, `sort-az-za` | `ascending`, `descending` | `ascending` | `descending` |
| `spell-check` | `checking`, `correct`, `incorrect` | `checking` | — |
| `square` | `unchecked`, `checked`, `mixed` | `unchecked` | `checked` |
| `square-play-pause` | `play`, `buffering`, `pause`, `stop` | `play` | `pause` |
| `star` | `idle`, `saved` | `idle` | `saved` |
| `sun-moon` | `light`, `dark` | `light` | `dark` |
| `table-cells-merge-split` | `merge`, `split` | `merge` | `split` |
| `ticket` | `idle`, `checking`, `verified`, `failed` | `idle` | `verified` |
| `timer` | `idle`, `running`, `paused`, `elapsed`, `off` | `idle` | `off` |
| `toggle` | `off`, `on` | `off` | `on` |
| `trash` | `idle`, `deleting`, `deleted`, `failed` | `idle` | — |
| `user-round` | `pending`, `verified` | `pending` | `verified` |
| `video` | `on`, `off`, `blocked` | `on` | `off` |
| `volume-2` | `high`, `low`, `muted` | `high` | `muted` |
| `webcam` | `on`, `off`, `blocked` | `on` | `off` |
| `webhook` | `on`, `off`, `delivering`, `failed` | `on` | `off` |
| `wifi` | `strong`, `medium`, `weak`, `offline` | `strong` | `offline` |

### Editor previews

Nuxt generates `.nuxt/ui/icons.d.ts` on prepare, development startup and build. Hover over the `name` prop in a Vue template for a direct preview link. The component declaration links to the full motion GIF and this chapter. Vue Language Tools can omit that documentation on the template tag itself. The same per-icon links are available in `UI.Icon.Catalog`. A static entry opens the local SVG. Motion entries open `.cache/ui/<name>.gif` at normal and half speed. The caption identifies the gesture and its pose (e.g. `1× / front / play`). A looping state runs for three cycles at each speed. The live component keeps running until the state changes. The footer aligns speed and state to the right, for example `1× / syncing`. Reserve space for the widest caption at either speed. Keep equal gaps between the timeline and the two text blocks. Editors differ in how they display links on string literals.

Use `UI.Icon.Name` for dynamic names. `UI.Icon.Motion` includes icons with a gesture, named states or both. `UI.Icon.Playable` supports playback and `loop`. Use `UI.Icon.State<Name>` for the allowed state names and `UI.Icon.Binary` for icons that accept `active`. External collections render as static icons.

Keep one JSON file per local icon in `assets/animations/`. The UI module watches motion files during development and caches renders by their resolved JSON and Animator version. A type-only prepare reuses cached GIFs. Dev and build generate missing previews. Generated previews belong in the Nuxt build directory and stay out of the application bundle.

### Playback speed

Pass a positive number to `speed`. Use `:speed="0.5"` for half speed or `:speed="2"` for double speed. A 300 ms transition takes 600 ms or 150 ms respectively. The multiplier applies to the next action or state change, including layer delays and impacts in both directions. Missing or invalid values fall back to 1. Static icons ignore it. Reduced motion takes priority.

```vue
<UIIcon ref="refresh" name="refresh" :speed="0.5" />
<UIIcon name="folder" :active="expanded" :speed="2" />
<UIIcon name="play-pause" :active="playing" />
```

### Delay

`delay` is a pause in milliseconds. It defaults to zero and stays the same at any playback speed. Negative and non-finite values count as zero.

- **Playback** starts immediately. With `loop`, the pause begins after the last layer finishes. One-shot calls to `play()` ignore the pause.
- **State changes** render immediately on first mount. Later changes wait for every finite track of the current gesture or transition, then apply the delay. Only the latest request survives. Returning to the displayed state cancels the pending change. Infinite cycles never block the next transition. Reduced motion skips the wait.

```vue
<UIIcon name="refresh" loop :delay="800" />
<UIIcon name="square" :active="checked" :delay="150" />
```

### Looping an action

```vue
<UIIcon name="activity" :loop="streaming" />
<UIIcon name="vadivam:refresh" loop :speed="0.5" />
```

With `loop`, playback starts on mount and repeats until the prop turns false. All layers repeat together, including their delays. Changing speed restarts the cycle. Reduced motion suspends the loop and restores the resting glyph. Leave `loop` off for a single response to a click.

### Looping inside a state

Use `<UIIcon name="folder-sync" state="syncing" />` for a pending request. Set `states.syncing.loop` to `true` in the definition. The caller needs no timer or `loop` prop. The sync arrows curl into a ring once, rotate every 640 ms at normal speed, and leave from the current angle when the result arrives. With reduced motion the ring stays still.

Use `<UIIcon name="gauge" state="high" loop />` for a vibrating needle. The spring settles first, then the needle trembles by less than 3° on either side of the reading. Without `loop`, all three levels settle and hold. Use `states.high.loop: "optional"` for this opt-in behavior.

Give each moving layer a `cycles.syncing` track for continuous motion. Match the first and last poses visually and use linear easing for constant rotation. Leave the track out to repeat the ordinary action, including its preparation and return. See folder-sync and file-down.

### One-shot actions

Every named state of a local icon supports `play()`. The caller uses the same ref in every state. Choose a gesture that reinforces the current pose. A folder moves its flap a little, a switch nudges the thumb toward the middle, and a failed operation shakes its cross. None of these gestures changes the value.

Reuse `motion` when it fits the visible pose. Add `actions[key]` when the pose changes the direction, geometry or meaning of the gesture. Looping states always need an explicit action. Prefer a separate layer or the group so the loop keeps its phase. Check that the first and last frames match the displayed pose, including any translation or rotation already applied.
In layers-front-back, the middle layer springs forward in `front` and recedes in `back`. Each gesture finishes in its starting pose. If the state changes during playback, the last request takes effect when the gesture ends.

Call `play()` when an action begins. Repeated calls during playback are ignored. Use a [loader](08-motion.md#state-transitions) for pending work.

```vue
<script setup lang="ts">
    const refresh = useTemplateRef<{ play(): Promise<void> }>('refresh')
</script>

<template>
    <button type="button" @click="refresh?.play()">
        <UIIcon ref="refresh" name="refresh" class="size-5" />
        Refresh
    </button>
</template>
```

| Name | Motion |
| --- | --- |
| `zoom-in`, `zoom-out` | The plus expands or the minus contracts inside a stationary lens. |
| `focus` | Four corners close in on a fixed target and settle back. |
| `gauge` | Call `play()` for a quick sweep relative to the selected level. The needle returns to that level. |
| `chart-line` | The trace advances from the vertical axis through both bends. |
| `chart-bar` | Each bar retracts to the same left edge and extends in sequence. |
| `chart-pie` | The upper sector lifts away from the fixed chart and settles back. |
| `radar` | One sweep across the upper sector. Use `scanning` for repeated full turns. |
| `timer-reset` | The hand swings back to twelve. The reset arrow stays fixed. |
| `bell` | The clapper follows the swing with a short delay and slides along the rim. Both ends stay on the rim. |
| `settings` | The gear turns briefly around its hub. |
| `rocket` | The rocket draws back, launches along its axis and leaves a short fading trail. |
| `rotate-cw`, `rotate-ccw` | The arrow contracts to clear the corners during a full turn in the indicated direction. |
| `external-link` | The arrow moves diagonally while the frame stays still. |
| `terminal` | The prompt advances one character and the cursor blinks once. |
| `logs` | The first row fades out as the next two rise and a new row enters below. |
| `activity` | A fresh heartbeat traces the resting line from left to right. The spike stays fixed. A short pause separates beats in a loop. |
| `arrow-left`, `arrow-right`, `arrow-up`, `arrow-down` | The tip leads the shaft along the navigation axis, then both return to rest. |
| `chevrons-left`, `chevrons-right` | The leading chevron moves first. The second follows 55 ms later. |
| `sliders-horizontal` | The top and middle handles move in sequence. Their rails stay attached. |
| `ellipsis` | The dots rise and settle from left to right, 85 ms apart. |
| `list-restart` | The reset arrow turns counterclockwise below the stationary rows. |
| `check` | The check draws back and extends through the long stroke on success. |
| `check-check` | The second check follows the first by 125 ms to acknowledge delivery. |
| `x` | Both diagonals shorten toward the center and spring back. |
| `circle-exclamation-point` | A single lateral shake moves the punctuation inside a fixed ring. |
| `copy-check` | The check redraws over two stationary sheets. Play it after the clipboard write succeeds. |
| `clipboard-paste` | The arrow draws back and moves right as content leaves the clipboard. |
| `undo`, `redo` | The arrows follow mirrored arcs and return to rest. |
| `eraser` | A short sweep clears part of the baseline before the line returns. |
| `key` | The key turns a few degrees around the tip and settles back. |
| `git-branch` | A curve grows from the main line toward the new branch tip. |
| `git-commit-horizontal` | The commit contracts and settles. Both ends of the line stay attached. |
| `git-merge` | The curve travels from the side branch back to the main line. |
| `git-fork` | Two paths extend together from the central junction. |
| `git-compare-arrows` | The arrowheads move in opposite directions between stationary commits. |
| `git-pull-request-create` | The two strokes of the plus sign come together 65 ms apart. |
| `diff` | The plus and minus draw together briefly, then separate and settle. |
| `network` | A pulse travels from the parent node down the branches to both children. |
| `share-2` | Both outer nodes move along their connections to the fixed hub. |
| `database-search` | The lens sweeps along the base while the database stays still. |
| `archive` | The lid lifts and settles on the box. |
| `archive-restore` | The arrow rises through the opening in the base. |
| `files` | The front sheet slides diagonally away from the copy behind it. |
| `send` | The plane pulls back briefly before flying toward the upper right. |
| `inbox` | The centre of the tray dips and springs back. |
| `reply`, `reply-all` | The tip pulls left while the tail stays anchored. The second tip follows 75 ms later. |
| `message-square-more` | The three dots rise in sequence from left to right. |
| `user-plus`, `user-minus` | The plus opens in two strokes. The minus retracts toward the shoulder. |
| `user-search`, `user-cog` | The lens scans beside the shoulder. The gear turns on its own axle. |
| `users`, `contact`, `at-sign` | The rear figure steps out, the portrait nods, or the outer stroke extends. |
| `workflow`, `boxes-linked` | A pulse travels between nodes or the link opens and reconnects. |
| `layers`, `container`, `cpu` | The stack separates, ribs extend in sequence, or pins pulse clockwise. |
| `cloud-sync` | A single turn curls the arrows into a ring and returns them to idle. |
| `skip-back`, `skip-forward` | The triangle approaches the fixed stop and springs back. |
| `switch-camera` | The camera contracts as the arrows turn around the lens. |
| `text-wrap` | The return arrow retracts along the lower baseline and extends again. |
| `list-indent-increase`, `list-indent-decrease` | The middle line shortens as the arrow moves into the space. |
| `remove-formatting` | The two strokes of the cross retract and return in sequence. |
| `replace`, `replace-all` | Motion passes from the source through the arrow to the replacement. |
| `calendar-arrow-left`, `calendar-arrow-right` | The arrow draws back, travels toward the requested period and settles under the header. |
| `hourglass` | The symmetric frame contracts to clear the corners during a half turn. |
| `rotate-ccw-clock` | The long hand rewinds one full turn and settles at twelve. Both hands shorten during the turn. The short hand retracts into the pivot as the long hand passes. The outer arrow stays fixed. |
| `wallet`, `coins` | The wallet lip lifts. The top coin lifts to reveal the rim beneath it. The upright coin stays fixed against the stack. |
| `banknote-arrow-down`, `banknote-arrow-up` | The arrow moves independently of the note. |
| `receipt-text`, `calculator` | Receipt lines retract and print in order. Three keys depress and rebound in sequence before the equals sign returns to the display. |
| `flag`, `lightbulb` | The fabric ripples from a fixed pole. The light rays pull in and spring back. |
| `settings-2` | The knobs trade places on separate rails. Each rail stops at the rim of its knob. |
| `languages` | The two letterforms lift in sequence. |
| `palette`, `contrast` | Paint marks swell one by one. The divider bows across the disc and settles. |
| `search` | Set `state="found"` for a check, `"failed"` for a cross or `"empty"` for a dash. Call `play()` to replay the current result without changing state. |
| `scan-line`, `scan-qr-code` | A single sweep or focus gesture previews a scan. Use `scanning` for work in progress. |
| `file-search`, `folder-search` | The lens traces the document or folder while its outline stays still. |
| `list-plus-minus` | The last row retracts as the current sign contracts. Both settle back into place. |
| `folders`, `square-stack` | The folders separate along a diagonal. The cards move in sequence from back to front. |
| `layers-front-back` | The middle layer lifts or recedes according to the selected order. |
| `camera`, `webcam` | The lens closes and reopens while the housing stays still. |
| `rewind`, `fast-forward` | The leading triangle moves first. Both narrow as the second catches up. |
| `eject` | The triangle dips before it lifts away from the fixed baseline. |
| `crop` | Opposite corners move inward while the four outer tips stay fixed. |
| `scissors` | Both blades pivot around the same hinge, close briefly and reopen. |
| `pipette` | The tip touches the sample along the barrel axis and lifts away. |
| `image-upscale` | The arrow moves toward the upper right. The sun and landscape stay still. |
| `layers-2` | The top sheet lifts away. The lower sheet responds a moment later. |
| `wand-sparkles` | The wand flicks at the grip. The two glints flash in sequence. |
| `image` | The sun pulses, the slash dims, a dot pulses inside the spinning ring or the cross shakes, depending on the current state. |

### Persistent states

The parent owns `state` or its boolean shortcut `active`. Keep the same component mounted so it can finish the current transition. Changing the icon name starts a new instance of the artwork.

```vue
<script setup lang="ts">
    const expanded = ref<boolean>()
</script>

<template>
    <button type="button" :aria-expanded="!!expanded" @click="expanded = !expanded">
        <UIIcon name="folder" :active="!!expanded" class="size-5" />
        Projects
        <UIIcon name="chevron" :active="!!expanded" class="size-4" />
    </button>
    <div v-show="expanded"><slot /></div>
</template>
```

Use the pending state until the request settles. Assign the result explicitly and clear it on retry or the next edit. For a search, choose `empty` for a successful request with zero matches and `failed` when the request could not finish. For biometrics, report only the result returned by the authentication provider.

For copy, start the gesture and the clipboard write together. Calling `play()` preserves the displayed state. If the result changes from `copied` to `failed` during the gesture, only the cross appears after the gesture finishes. The same rule applies during a transition between states.

```vue
<script setup lang="ts">
    const copy = useTemplateRef<{ play(): Promise<void> }>('copy')
    const status = ref<UI.Icon.State<'copy'>>()

    async function write() {
        void copy.value?.play()
        try {
            await navigator.clipboard.writeText('Iota')
            status.value = 'copied'
        } catch {
            status.value = 'failed'
        }
    }
</script>

<template>
    <button type="button" @click="write">
        <UIIcon ref="copy" name="copy" :state="status" />
        Copy
    </button>
</template>
```

| Operation | Motion and result |
| --- | --- |
| `gauge` | Bind a qualitative level with `<UIIcon name="gauge" :state="level" />`. The needle points left at −60°, straight up at 0° or right at +60°. It overshoots in the direction of travel and settles in 500 ms at normal speed. The dial stays fixed. |
| `timer` | Use `running` for a repeating hand, `paused` for two bars, `elapsed` for a check and `off` for a disabled timer. The hand signals activity. The application owns the countdown. |
| `radar` | Use `scanning` until the scan ends. Set `detected` for a target or return to `idle` for no matches. |
| `monitor-play-pause` | Select the command available in the monitor. Use `pause` during playback and `stop` when stopping is the only available action. |
| `lock`, `lock-keyhole` | While unlocking, the shackle compresses with both feet seated. Only `unlocked` releases it. A failed attempt keeps the shackle closed and shows a cross. |
| `power` | Use `starting` and `stopping` during the request. The stem and ring pulse in opposite sequences. Reserve the diagonal for a confirmed shutdown. |
| `rocket` | Call `play()` for one launch. Use `launching` until the deployment finishes. A check or cross replaces the exhaust on completion. |
| `link` | The centre stroke pulses along the chain axis while connecting. It disappears when the link breaks. |
| `network` | Call `play()` for one pulse. While connecting, the pulse repeats from the parent to the children. Offline nodes separate. A cross marks a failed attempt. |
| `plug-unplug` | The contacts approach but stay apart until the connection succeeds. Failure adds a cross above the loose plug. |
| `server` | The vents and indicator pulse in sequence during startup. A cross replaces the indicator on failure. |
| `webhook` | A pulse travels around the three arms during delivery. Return to `on` on success. A cross replaces the receiving end on failure. |
| `bell` | Use `play()` for one notification and `ringing` for a sustained alert. A diagonal stroke marks `muted`. |
| `activity` | Use `live` while receiving samples. The pulse repeats along a fixed trace. Two bars mark `paused`. |
| `send` | The plane moves along its axis while sending. A check or cross appears behind the tail after the request settles. |
| `refresh` | The arrows rotate continuously while fetching. The centre holds the result. |
| `save`, `save-all` | The label slides or the disks separate in sequence. The result appears on the front disk. |
| `clipboard-paste` | The arrow gives way to a check after insertion or a cross on failure. |
| `copy-check` | This confirmation glyph defaults to a check. Select `idle` for a dash or `failed` for a cross. Use `copy` for a button before the first write. |
| `git-merge` | The side branch retraces its path while merging. A check confirms the merge. A cross flags a conflict. |
| `git-pull-request-create` | The plus contracts in two steps while creating. Replace it with the confirmed result. |
| `git-pull-request` | A dashed branch becomes solid when ready. A merged branch joins the main line. A closed request leaves the commits disconnected and shows a cross. |
| `copy` | The front sheet settles, then the folded corner makes room for the result. |
| `database-backup` | The rear cylinder lifts and lands. The front rim clears for the result. |
| `trash` | The lid pivots around its left edge. The bin stays anchored. |
| `search` | An arc travels inside the lens. A check, dash or cross indicates matches, no matches or failure. |
| `scan-face`, `fingerprint-pattern` | The corners focus or a pulse travels across the ridges. The outer frame stays visible around the result. |
| `log-in`, `log-out` | The arrow moves through the doorway. The fixed jamb identifies the direction after the arrow disappears. |
| `download`, `upload` | The arrow travels toward or away from a fixed tray. |
| `wifi-sync` | The arrows curl into a ring and turn until the request settles. A gap keeps each tip clear of the opposite stroke. |
| `database-arrow-down`, `database-arrow-up` | The export or import arrow moves beside the stationary cylinder. |
| `hard-drive-download`, `hard-drive-upload` | The indicator blinks as the write lands or just before the read begins. |
| `file-down`, `file-up` | The arrow pulls back and travels in the transfer direction. The folded corner stays fixed. |
| `folder-sync` | The vertical arrows curl into a compact ring and keep turning in sync with `wifi-sync`. The folder stays still. |

| Name | Meaning of active | Motion |
| --- | --- | --- |
| `folder` | Open | The front pivots along the bottom edge at y = 21. Its projected height drops to 75% as the top moves right. |
| `lock` | Unlocked | The shackle pivots 30° around its right foot. The body dips 0.92 units only when the shackle closes. Use the confirmed lock state. |
| `toggle` | On | The knob slides eight units along the track. The track nudges 0.56 units in the direction of travel. |
| `chevron` | Expanded | The arrow turns 90° around the center. It compresses to 88% on activation and reversal. |
| `menu` | Menu open | The outer strokes form one diagonal of the close symbol. The middle stroke forms the other. |
| `eye` | Content hidden | The lid closes over the pupil. Bind `active` to the hidden state. |
| `panel-right`, `panel-top` | Panel expanded | The divider moves towards the centre. The arrow points back to the outer edge. |
| `columns-rows` | Rows | The divider pivots through a quarter turn inside the fixed frame. |
| `group-ungroup` | Grouped | Show the available action. Separate objects offer a common frame. Grouped objects offer two separate shapes. |
| `pin` | Pinned | The crossed pin offers to unpin the item. |
| `panel-left` | Panel expanded | The divider moves right and the arrow points back. The frame stays fixed. |
| `maximize-minimize` | Fullscreen | Four corners bend inward to suggest restoring the window. Follow the actual fullscreen state. |
| `plus-minus` | Expanded | The vertical stroke retracts into the horizontal stroke. |
| `bookmark` | Saved | A check appears inside the fixed ribbon. |
| `panel-bottom` | Panel expanded | The divider rises and the arrow points down. |
| `volume-2` | Muted | The sound waves form a cross beside the speaker. |
| `play-pause` | Playing | The triangle splits into pause bars. Follow the playback state. |
| `power` | Powered off | The ring opens around a diagonal stroke once shutdown is confirmed. |
| `expand-shrink` | Expanded | Four arrowheads turn inward along the diagonals to offer the shrink action. |
| `chevrons-up-down` | All groups expanded | Both chevrons point inward to offer collapse all. |
| `list-grid` | Grid view | The two pairs of lines close into tiles. The left column stays fixed. |
| `sort-asc-desc` | Descending | The first and last rows exchange lengths around a fixed middle row. |
| `sort-az-za` | Z to A | The letters change in place beside a fixed arrow. |
| `sort-01-10` | High to low | The digits change in place beside a fixed arrow. |
| `funnel` | Filters applied | The funnel shifts left to reveal the clear symbol. Bind this to applied filters, independently of whether the panel is open. |
| `square` | Checked | The short stroke leads into the long stroke. Clearing the box erases the check in reverse. |
| `circle` | Selected | The inner dot grows from the center of the ring. |
| `circle-plus-minus` | Expanded | The vertical stroke retracts inside a fixed circle. |
| `square-plus-minus` | Expanded | The same motion marks an open tree node inside a square. |
| `save` | Saved | The lower panel recedes as the check draws in. Set `active` after confirmation and clear it on the next edit. |
| `clipboard` | Verified | A check appears below the fixed clip and stays until verification expires. |
| `lock-keyhole` | Unlocked | The shackle turns around its right foot. The keyhole stays aligned with the body as it settles on closing. |
| `shield` | Verified | A check draws inside the fixed shield once verification succeeds. |
| `user` | Verified user | The right shoulder makes room for a check while the head stays fixed. |
| `git-pull-request` | Ready for review | The dashed draft line becomes a continuous branch. Bind `active` to the confirmed review status. |
| `link` | Broken | The center stroke retracts and the two links separate. |
| `plug-unplug` | Unplugged | The halves slide apart along the contact axis. |
| `webhook` | Disabled | The three arms make room for a diagonal stroke. |
| `globe` | Private | The outline, meridian and equator shorten along fixed paths to make room for the lock. |
| `wifi` | Offline | Each arc keeps its radius as its ends recede from the diagonal. |
| `database` | Verified | The lower rim recedes as the confirmation check draws in. |
| `server` | Offline | The vents shorten as a diagonal crosses the fixed enclosure. |
| `file` | Verified | A check draws inside the page. |
| `package` | Open | The seam recedes as both flaps lift along the rear edges. |
| `bell-dot` | Read | A check replaces the unread dot inside the bell. |
| `mail` | Open | The envelope opens to reveal two lines of text. The unread marker occupies a gap in the upper right corner. |
| `mic`, `video`, `screen-share` | Off or blocked | A slash indicates a user choice. An exclamation mark indicates unavailable access. |
| `captions` | Off | The caption strokes make room for the slash. |
| `repeat` | One or off | The number marks a single track. The slash disables repeat. |
| `case-lower-upper` | Upper | Both lowercase letters rise into capitals along one baseline. |
| `table-cells-merge-split` | Merge or split | The vertical divider moves between the outer rows and the middle row. |
| `list-chevrons-up-down` | Expand all or collapse all | The chevrons point out or in beside three stationary rows. |
| `list-plus-minus` | Plus or minus | The vertical stroke retracts. The last row stays aligned with the sign. |
| `layers-front-back` | Front or back | A complete outline identifies the foreground layer. The layers behind it show only their exposed edges. |
| `circle-play-pause`, `square-play-pause` | Play, buffering, pause or stop | Only the center changes. Pass `buffering` while the player waits for media. The ring stops when a command returns. |
| `camera`, `webcam` | On, off or blocked | A diagonal indicates a disabled device. An exclamation mark indicates unavailable access. |
| `image` | Visible, hidden, loading or failed | Use `hidden` for deliberate concealment and `failed` for a load error. The ring spins only during `loading`. |
| `bluetooth` | Idle, searching, connected or off | The signal pulses during discovery. Side marks indicate a connection. A slash means the radio is off. |
| `sun-moon` | Light or dark | The rays retract while the disc folds into a crescent. Use the current theme for `state`. |
| `star` | Saved | The upper right point opens to make room for a check. |
| `flag` | Off | A diagonal crosses a gap in the outline. |
| `lightbulb` | Off | The rays retract. The glass and base keep the same outline in both states. |
| `file-search`, `folder-search` | Searching, found, empty or failed | The lens moves during a search. A check means a match, a dash means no results and a cross means failure. |
| `scan-line`, `scan-qr-code` | Scanning, matched or failed | A check or cross replaces the line or code when the scan completes. |
| `locate` | Locating, fixed or unavailable | The reticle stays fixed. A rotating arc gives way to a circle or cross. |
| `map-pin` | Checking, verified or failed | The result appears inside the pin so its tip keeps pointing to the same location. |
| `calendar` | Confirmed or unavailable | The date area holds a check or cross below the fixed header. |
| `calendar-sync` | Syncing, synced or failed | The arrows curl into a loop, then give way to the result. |
| `alarm-clock` | Ringing or off | Only the bells shake. The diagonal marks a disabled alarm. |
| `clock` | Running | The long hand sweeps around the pivot. Call `play()` for a single tick. |
| `credit-card`, `ticket` | Checking, verified or failed | Keep the ring moving until validation completes. A check means accepted and a cross means rejected. |
| `spell-check` | Correct or incorrect | The spinner runs until the checker reports a result. |
| `user-round` | Verified | The shoulder makes room for the check. |
| `bug-play-stop` | Running | The play triangle becomes a stop square while debugging. |
| `package-check` | Verified or failed | The checking ring loops until the result replaces it. |
| `cloud-sync` | Syncing, synced or failed | The arrows rotate continuously while syncing. A check or cross replaces them. |
| `message-circle` | Off | Two segments retract along the outline to clear the diagonal. |

For selection controls, bind `active` to the checked value of the native checkbox or radio input. Keep the input responsible for focus, keyboard interaction and the accessible state.

The folder builds on Hinge (02). One continuous path draws the bottom edge once. The lower left corner stays fixed as the flap opens. Stateful transitions use [Settle](08-motion.md#primary-easing) over 300 ms. Reduced motion skips one-shot actions and shows the requested state immediately. Label the parent control and expose its state to assistive technology.

## Adding an icon

### One file per icon

Use a static Vadivam name directly when the glyph needs no motion. For a local gesture, named states or both, add **one file** at `assets/animations/<name>.json`. The filename is the public name. Keep the directory flat and JSON-only. Leave SVG exports, GIFs and per-icon folders out of this directory.

Use lowercase words separated by hyphens. Name opposite commands together, as in `play-pause` and `expand-shrink`. Keep a single name for an object like `eye` or `folder`. A local definition overrides the matching Vadivam name with or without the prefix. Other collections go directly to NuxtIcon.

### Choose the geometry

Use `source` to reference a glyph in the installed `@iconify-json/vadivam` package. Count its `<path>` elements from zero in source order. Each layer takes exactly one of `path` (an index) or `d` (a local contour). A path reference imports only the contour. Use local coordinates when splitting a shape, changing its pivot geometry or adapting it for a morph. Keep the layer order in drawing order.

For example, this minimal gesture uses the first path of rotate-ccw.

```json
{
    "source": "vadivam:rotate-ccw",
    "origin": "12px 12px",
    "layers": [
        {
            "path": 0,
            "origin": "12px 12px",
            "motion": {
                "duration": 480,
                "delay": 0,
                "easing": "ease-in-out",
                "frames": [
                    { "transform": "rotate(0deg)" },
                    { "transform": "rotate(-360deg)" }
                ]
            }
        }
    ]
}
```

See settings for multiple referenced paths, chart-line for a shared axis with a custom curve, and folder for fully local geometry. Omit `source` when all contours are local. After upgrading Vadivam, inspect the referenced paths for changes in order or shape.

### Plan the states first

Before drawing, list the values the caller can observe, including the first server render, retry and cancellation. Keep a one-shot gesture when there is no durable result. Choose stable names for the other cases. Use folder-sync for a request, wifi for levels and square for partial selection. Keep every pose in the same file. Record the default, states and optional boolean shortcut in the table above.

### Draw and animate

- Draw the endpoints first. Use the same 24 × 24 viewBox and layer order. Each independently moving part needs its own path. Use `currentColor`, no fill, a 2-unit stroke, round caps and joins. Keep the full stroke inside the frame through the entire motion.
- Choose the physical constraint. A hinge stays fixed, a knob follows its track and a hanging part trails its support. Set each pivot with `origin` in SVG coordinates, for example `16px 9px` at the lock's right foot.
- Keep each gesture, loop and impact beside its geometry. A fixed frame and moving needle belong to separate layers.
- Give the main movement one readable response. Compress during acceleration, let a loose part lag, or time a small displacement to contact. In the lock example, the body starts moving 138 ms after closing begins, reaches 0.92 units down at 210 ms and returns to rest at 354 ms.
- Identify the moving part, its pivot and what stops it. Keep fixed parts still. Add a group impact only when contact would move the entire object.
- Use [Settle](08-motion.md#primary-easing) for travel. Use a damped sequence for a swinging part. Finish every temporary effect at its original transform. Request two results before contact and verify that only the last follows the current movement.

### Motion file

| Field | How to use it |
| --- | --- |
| `source` | Optional local Iconify glyph, for example `vadivam:settings`. |
| `layers[].path` | Zero-based index into the source glyph. Use `d` for a custom path instead. |
| `actions[key]`, `layers[].actions[key]` | Override the shared gesture for the displayed state. Only visible layers play. During a running state loop, only explicit actions play alongside the loop. Without an applicable track, `play()` does nothing. |
| `motion`, `layers[].motion` | Define a gesture on the group or individual paths. Combine with `states` when the icon also shows a result. |
| `states`, `default` | List named poses in preview order. Set the default explicitly. The preview visits it first. |
| `active` | Optional state name for boolean compatibility. Only declare it when a boolean has a clear meaning. |
| `states[key].end` | Select the end geometry, dash direction and impact. Several results can share the same outline. |
| `states[key].loop` | Use `true` for automatic playback or `"optional"` to require the `loop` prop on a playable icon. Keep the initial pose legible without movement. |
| `layers[].cycles[key]` | Optional repeating track for one looping state. Set `d` on the track to enter a fixed contour once, then repeat the keyframes. A delay applies once on entry. |
| `layers[].show` | Fade this layer in for the listed names. Omit for a shared path. |
| `layers[].turn` | Map state names to CSS transforms around the layer origin. A gesture on a layer with `turn` adds its transform to the current pose. Start and end the gesture at the identity transform. |
| `origin`, `layers` | Set the group pivot and ordered paths. Each layer can have a separate origin. |
| `transition` | For stateful icons, set duration in milliseconds and CSS easing, normally `300` and `var(--ease-settle)`. |
| `layers[].draw` | Set a dash length in SVG units just above the path length. Use `reverse: true` to retract a visible segment on activation. Keep the path fixed in both states. See square. |
| `layers[].d`, `layers[].endD` | For a changing outline, supply both paths with matching commands and point order. Keep shared edges in one path. The browser transitions `d` between the two SVG endpoints. See folder. |
| `layers[].start`, `layers[].end` | CSS transforms at each endpoint. An omitted transform means identity. Omit both for fixed paths. |
| `impact.start`, `impact.end` | Optional tracks on the whole group when arriving at that endpoint. Set `from` on a track to restrict it to one previous state. Omit `from` to accept any previous state. Use an empty `impact` object if neither direction needs a track. |

For uniform `scale(s)` keyframes, set `strokeWidth` to `2 / s` at each stop. This keeps the visible stroke close to two units between stops. Use refresh as a reference.

A track contains `duration`, `delay` in milliseconds, `easing` and an ordered `frames` array. Use `settle` for the theme curve or a CSS easing value. For a spring with a rebound, use evenly spaced unitless samples in `linear(...)`, starting at 0 and ending at 1. See gauge. Set `offset` between 0 and 1 for uneven timing. For a one-shot path change, use a CSS `path("…")` value in each frame’s `d` with matching commands. Use `transform: "none"` when only the contour or opacity changes. The last frame must reproduce the resting image, even when rows swap places as in `logs`.

The lock only dips when the shackle comes down from `unlocked`. A failed unlock attempt leaves the body still.

```json
{
    "from": "unlocked",
    "duration": 216,
    "delay": 138,
    "easing": "ease-in-out",
    "frames": [
        { "transform": "translateY(0px)" },
        { "transform": "translateY(0.92px)" },
        { "transform": "translateY(-0.28px)" },
        { "transform": "translateY(0px)" }
    ]
}
```

### Wire and verify

The UI module reads `assets/animations/*.json` during prepare, development and build. The resolver expands path references locally and rejects unknown sources, invalid indices and ambiguous layers. Nuxt generates `.nuxt/ui/motion.ts` for UIIcon, `.nuxt/ui/icons.d.ts` for the editor and static SVGs under `.nuxt/ui/previews/`. Development and build generate GIFs in `.cache/ui/`. Prepare links only to up-to-date GIFs so a cold cache never blocks type generation. The development watcher refreshes the templates when definitions change. Keep generated files out of version control.

### Server rendering

Both runtimes import the same resolved geometry. No network request or SVG parsing is required to display a local motion icon. The server and browser select the same paths from `name`, `state` and `active`. Provide the same initial state on both sides. An initially open folder renders open in the first HTML response. A looping state starts playback after mount. Reduced motion keeps the resting pose. For static icons, install or configure the chosen Nuxt Icon collection on the server.

### Checks

Check each named pose first, then inspect the animation at 16, 20 and 24 px on both themes. Try quick reversals, repeated clicks, keyboard activation and reduced motion. Check the first HTML response with an active icon and watch for hydration warnings. Use the generated GIF for individual reviews. After changing the collection, refresh the motion GIF and check the names, state order and counts against the JSON files. Keep earlier proposals in the history below.

## Design history

The first studies compared folder silhouettes. Later sheets separated [one-shot actions](assets/icons/animated.gif) and [two-state transitions](assets/icons/stateful.gif). Once each named pose could play its own gesture, one timeline per icon made both behaviors visible together.

### 01 · Folder states

![Three folders opening and closing on Linen and Soot, shown at 96, 16, 20 and 24 px](assets/icons/folders.gif)

[Interactive comparison](assets/icons/folders.html) · [MP4 at 2400 × 1440, 60 fps](assets/icons/folders.mp4) · [Animated SVG](assets/icons/folders.svg)

Open the HTML locally. Toggle the folders together to compare timing. Turn off synchronization to inspect one pair. Interrupt an opening motion to check the return. The light and dark copies share state.

| Study | Closed | Open | Trade-off |
| --- | --- | --- | --- |
| 01 · Trace | Plain outline | A seam draws from right to left around the front flap. | The seam makes the two states easy to distinguish at 16 px. |
| 02 · Hinge | Horizontal seam | The front edge tilts forward. | The outline moves continuously, but the state change is subtler. |
| 03 · Paper | Horizontal seam | The lip drops to reveal a sheet. | The sheet needs room at small sizes and can imply a folder has contents. |

### Building the transition

Start with a 24 × 24 viewBox, a 2-unit stroke in `currentColor` and round joins and caps. Keep the tab, left edge and baseline fixed. Split the outline into a back, a front edge and a seam. Match the path commands at both endpoints so the segments interpolate continuously.

The studies use [Settle](08-motion.md#primary-easing) over 300 ms in each direction. The recording repeats at 900 ms. These early studies explored immediate reversal. The component now finishes the transition before showing the latest request. Keep stroke width constant. Clip neither the stroke nor the small overshoot.

For a disclosure control, drive the drawing and `aria-expanded` from the same state. Keep the SVG decorative. With reduced motion enabled, render the target shape immediately. Verify both endpoints at 16, 20 and 24 px without relying on motion or color.

Adapted from [Vadivam](https://github.com/praveenjuge/vadivam) by Praveen Juge. [MIT license](assets/icons/vadivam-LICENSE.txt).
