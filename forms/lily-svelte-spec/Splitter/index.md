# Splitter

A headless, focusable separator between two resizable panels. Uses `role="separator"` with an orientation and a value range.

## What it is

A Svelte 5 headless primitive that renders a single empty `<div class="splitter ...">` with:

- `role="separator"`
- `aria-label`
- `aria-orientation`
- `tabindex="0"`
- default `aria-valuenow={50}`, `aria-valuemin={0}`, `aria-valuemax={100}`

## What it does

- Declares the element as a resizable separator (window splitter).
- Exposes orientation.
- Is keyboard-focusable.
  Use the arrow keys along the resize axis. Hold Shift to move ten steps. Home and End move to the bounds. Enter collapses to the minimum and restores the previous position. A vertical separator reverses its left and right keys in a right-to-left layout.

## When to use it

- Between two resizable panels (three-column layouts, editor/preview splits).
- Inside IDE-style layouts and dashboards.
- Any place the user can drag a handle to resize sibling regions.

## When not to use it

- Passive horizontal rules - use `Separator`.
- Resizable containers with a corner handle - use `Resizable`.
- Scrollbar UIs - use `ScrollBar`.

## How to use it

1. Place the `Splitter` between two panels in your layout.
2. Provide a translated `label`.
3. Choose `orientation` (`"vertical"` for side-by-side panels, `"horizontal"` for stacked).
4. Bind the current position with `bind:value`.
5. Use the value to size the panels and `onCommit` to persist a layout.

## Props

- `class` (string, optional, default `""`) - merged with the base `splitter` class.
- `label` (string, required) - accessible name via `aria-label`.
- `orientation` (`"horizontal" | "vertical"`, optional, default `"vertical"`).
- `value`, `min`, `max` — position and bounds, defaulting to 50, 0 and 100.
- `step` — amount to move per arrow key press, default 1.
- `unitSize` — pixels per unit, optional.
- `onChange` — receives each new position.
- `onCommit` — receives the settled position after a moving key press or drag.
- `...restProps` — additional attributes on the separator.

## Usage

Vertical splitter (between left and right panels):

```svelte
<script lang="ts">
  import Splitter from "./Splitter.svelte";
</script>

<div class="columns">
  <section>Left panel</section>
  <Splitter
    label="Resize left panel"
    orientation="vertical"
  />
  <section>Right panel</section>
</div>
```

Horizontal splitter (between top and bottom panels):

```svelte
<script lang="ts">
  import Splitter from "./Splitter.svelte";
</script>

<div class="rows">
  <section>Top</section>
  <Splitter
    label="Resize editor and preview"
    orientation="horizontal"
  />
  <section>Bottom</section>
</div>
```

Bound position:

```svelte
<script lang="ts">
  import Splitter from "./Splitter.svelte";
  let pos = $state(60);
</script>

<Splitter
  label="Resize sidebar"
  orientation="vertical"
  bind:value={pos}
/>
```

The position is a percentage of the parent by default. For a pixel-sized panel, use one CSS pixel per unit. A drag then measures movement from the press point, so pressing near the edge of the handle keeps the current position.

Keep a locked handle focusable with `aria-disabled`. A locked handle leaves modifier shortcuts and input method composition available. To cancel an individual movement, call `event.preventDefault()` from `onkeydown` or `onpointerdown` before the resize starts.

```svelte
<script lang="ts">
  import Splitter from "./Splitter.svelte";
  let locked = $state(true);
  let width = $state(40);
</script>

<label
  ><input
    type="checkbox"
    bind:checked={locked}
  /> Lock width</label
>
<Splitter
  label="Sidebar width"
  bind:value={width}
  aria-disabled={locked}
  onkeydown={(event) => {
    if (event.key === "End") event.preventDefault();
  }}
/>
<output>{width}%</output>
```

## Accessibility

- `role="separator"` with `aria-orientation` is the correct pattern for a window splitter.
- `aria-valuenow`/`aria-valuemin`/`aria-valuemax` communicate split position to assistive tech.
- `tabindex="0"` makes the splitter keyboard-focusable.
- Provide a visible focus indicator in the application theme.

References:

- WAI-ARIA Window Splitter Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/
- WAI-ARIA Separator Role: https://www.w3.org/TR/wai-aria-1.2/#separator

## Related components

- `Resizable` - a single resizable region (not between panels).
- `Separator` - passive horizontal rule.
- `ScrollBar` - custom scrollbar track.

---

Lily™ and Lily Design System™ are trademarks.
