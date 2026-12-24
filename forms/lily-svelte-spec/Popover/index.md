# Popover

A headless dialog overlay that displays contextual information or actions near its trigger element. It is a native `popover="auto"`: the browser opens it from a `command="toggle-popover"` trigger and closes it on Escape or a click outside.

## What it is

- Component: `Popover`
- HTML element: `<div popover="auto" role="dialog">` (always rendered)
- Role: `dialog`
- Category: overlay / floating content

## What it does

- Renders a `<div popover="auto" role="dialog">` with `aria-label`; the native Popover API shows it in the top layer and closes it on Escape or a click outside (light dismiss); `open` follows the element's `toggle` event, with a `hidden` fallback where `showPopover` is missing.
- Closed, it stays in the DOM (so a trigger can name its `id`) and the browser does not display it.
- Use `bind:open` to follow browser dismissal. A supplied `ontoggle` handler receives this panel’s native event after the binding updates. Toggle events from descendants leave the panel unchanged. The `hidden` fallback does not fire native toggle events.
- Spreads additional attributes onto the dialog `<div>`.

## When to use it

- Contextual panels anchored to a trigger button, such as inline help, quick actions, or preview cards.
- Rich interactive content (forms, buttons) that should appear on demand — richer than a tooltip.

## When not to use it

- For a simple hover/focus descriptor with no interactive content — use `Tooltip`.
- For a hover card tied to a link or avatar — use `HoverCard`.
- For a modal confirmation that blocks the rest of the UI — use `Dialog` or `AlertDialog`.
- For a top-of-page announcement — use `Banner` or `Notification`.
- For a side-slide panel — use `Drawer` or `Sheet`.

## How to use it

The consumer provides the trigger (`<button command="toggle-popover" commandfor="{id}">`) and any focus management; the browser handles Escape and light dismiss.

```svelte
<script lang="ts">
  import Popover from "./Popover.svelte";
</script>

<Popover label="Menu"><p>Options</p></Popover>
```

## Props

- `class` (`className`): string, default `""`. CSS class appended to `popover`.
- `label`: string, required. Accessible name for the dialog via `aria-label`.
- `open`: boolean, default `false`. Bindable with `bind:open`.
- `children`: Snippet, required. Popover content.
- `...restProps`: spread onto the `<div>`.

## Usage

### Toggle from a button

```svelte
<script lang="ts">
  import Popover from "./Popover.svelte";

  let open = $state(false);
</script>

<button
  type="button"
  onclick={() => (open = !open)}>Toggle info</button
>
<Popover
  label="Additional information"
  bind:open
>
  <p>Here is some contextual information.</p>
  <button
    type="button"
    onclick={() => (open = false)}>Close</button
  >
</Popover>
```

### Open on hover, close on Escape

```svelte
<script lang="ts">
  import Popover from "./Popover.svelte";

  let open = $state(false);
  function onKey(e: KeyboardEvent) {
    if (e.key === "Escape") open = false;
  }
</script>

<svelte:window onkeydown={onKey} />

<button
  type="button"
  onmouseenter={() => (open = true)}
  onmouseleave={() => (open = false)}
>
  Details
</button>
<Popover
  label="Details"
  bind:open
>
  <p>Quick preview content.</p>
</Popover>
```

### With a form inside

```svelte
<script lang="ts">
  import Popover from "./Popover.svelte";

  let open = $state(false);
  let email = $state("");
</script>

<button
  type="button"
  onclick={() => (open = true)}>Invite</button
>
<Popover
  label="Send invitation"
  bind:open
>
  <form
    onsubmit={(e) => {
      e.preventDefault();
      open = false;
    }}
  >
    <label
      >Email <input
        type="email"
        bind:value={email}
      /></label
    >
    <button type="submit">Send</button>
    <button
      type="button"
      onclick={() => (open = false)}>Cancel</button
    >
  </form>
</Popover>
```

### Controlled open state

```svelte
<script lang="ts">
  import Popover from "./Popover.svelte";

  let open = $state(true);
</script>

<Popover
  label="Welcome"
  {open}
>
  <p>Welcome aboard!</p>
</Popover>
```

### Extra attributes for positioning hooks

```svelte
<script lang="ts">
  import Popover from "./Popover.svelte";
  let open = $state(false);
</script>

<Popover
  label="Menu"
  bind:open
  data-anchor="top-right"
>
  <p>Choose an item.</p>
</Popover>
```

## Accessibility

- `role="dialog"` + `aria-label` expose the popover as a named dialog region.
- The browser handles Escape and outside presses. In the `hidden` fallback, handle dismissal by setting `open` to false.
- Keep Tab navigation available outside this non-modal dialog. Return focus to the trigger when a close button dismisses it. Leave focus on an outside control when the user selects it.

## Related components

- `Popup` — near-identical general-purpose overlay dialog.
- `Tooltip` — hover/focus descriptor for simple non-interactive text.
- `HoverCard` — rich hover-triggered card.
- `Dialog`, `AlertDialog`, `FileDialog` — modal alternatives.
- `Drawer`, `Sheet`, `SlideOutDrawer` — edge-anchored panels.
- `FloatingPanel` — free-floating panel variant.

---

Lily™ and Lily Design System™ are trademarks.
