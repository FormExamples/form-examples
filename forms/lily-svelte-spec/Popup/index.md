# Popup

A headless overlay dialog that temporarily appears over the main content for information, prompts, or actions. It is a native `popover="auto"`: the browser opens it from a `command="toggle-popover"` trigger and closes it on Escape or a click outside.

## What it is

- Component: `Popup`
- HTML element: `<div popover="auto" role="dialog">` (always rendered)
- Role: `dialog`
- Category: overlay / floating content

## What it does

- Renders a `<div popover="auto" role="dialog">` with `aria-label`; the native Popover API shows it in the top layer and closes it on Escape or a click outside (light dismiss); `open` follows the element's `toggle` event, with a `hidden` fallback where `showPopover` is missing.
- Unmounts completely when closed.
- Use `bind:open` to follow browser dismissal. A supplied `ontoggle` handler receives this panel’s native event after the binding updates. Toggle events from descendants leave the panel unchanged. The `hidden` fallback does not fire native toggle events.
- Spreads additional attributes onto the dialog `<div>`.

## When to use it

- Confirmations, prompts, and short user decisions that don't require a full modal dialog.
- Contextual actions surfaced above other content.
- Inline forms or controls that should overlay the page temporarily.

## When not to use it

- For a small descriptor tied to a trigger by proximity — use `Tooltip` or `Popover`.
- For blocking modal prompts — use `Dialog` or `AlertDialog`.
- For persistent top-of-page messages — use `Banner`, `SuperBanner`, or `Notification`.
- For side-anchored panels — use `Drawer`, `Sheet`, or `SlideOutDrawer`.

## How to use it

The consumer provides the trigger (`<button command="toggle-popover" commandfor="{id}">`) and any focus management; the browser handles Escape and light dismiss.

```svelte
<script lang="ts">
  import Popup from "./Popup.svelte";
</script>

<Popup label="Menu"><p>Options</p></Popup>
```

## Props

- `class` (`className`): string, default `""`. CSS class appended to `popup`.
- `label`: string, required. Accessible name for the dialog via `aria-label`.
- `open`: boolean, default `false`. Bindable with `bind:open`.
- `children`: Snippet, required. Popup content.
- `...restProps`: spread onto the `<div>`.

## Usage

### Confirmation popup

```svelte
<script lang="ts">
  import Popup from "./Popup.svelte";

  let open = $state(false);
</script>

<button
  type="button"
  onclick={() => (open = true)}>Delete</button
>
<Popup
  label="Confirm deletion"
  bind:open
>
  <p>Are you sure you want to proceed?</p>
  <button
    type="button"
    onclick={() => (open = false)}>Yes</button
  >
  <button
    type="button"
    onclick={() => (open = false)}>No</button
  >
</Popup>
```

### Toggle trigger

```svelte
<script lang="ts">
  import Popup from "./Popup.svelte";

  let open = $state(false);
</script>

<button
  type="button"
  onclick={() => (open = !open)}>Toggle popup</button
>
<Popup
  label="Info"
  bind:open
>
  <p>Popup content.</p>
</Popup>
```

### Escape to close

```svelte
<script lang="ts">
  import Popup from "./Popup.svelte";

  let open = $state(true);
  function onKey(e: KeyboardEvent) {
    if (e.key === "Escape") open = false;
  }
</script>

<svelte:window onkeydown={onKey} />

<Popup
  label="Welcome"
  bind:open
>
  <p>Press Escape to close.</p>
</Popup>
```

### With inline form

```svelte
<script lang="ts">
  import Popup from "./Popup.svelte";

  let open = $state(false);
  let tag = $state("");
</script>

<button
  type="button"
  onclick={() => (open = true)}>Add tag</button
>
<Popup
  label="New tag"
  bind:open
>
  <form
    onsubmit={(e) => {
      e.preventDefault();
      open = false;
    }}
  >
    <label
      >Name <input
        type="text"
        bind:value={tag}
      /></label
    >
    <button type="submit">Add</button>
    <button
      type="button"
      onclick={() => (open = false)}>Cancel</button
    >
  </form>
</Popup>
```

### With positioning hook

```svelte
<script lang="ts">
  import Popup from "./Popup.svelte";
  let open = $state(false);
</script>

<Popup
  label="Menu"
  bind:open
  data-anchor="top-center"
>
  <p>Choose an item.</p>
</Popup>
```

## Accessibility

- `role="dialog"` + `aria-label` expose the popup as a named dialog region.
- The browser handles Escape and outside presses. In the `hidden` fallback, handle dismissal by setting `open` to false.
- Keep Tab navigation available outside this non-modal dialog. Return focus to the trigger when a close button dismisses it. Leave focus on an outside control when the user selects it.

## Related components

- `Popover` — near-identical floating dialog variant.
- `Dialog`, `AlertDialog`, `FileDialog` — fully modal alternatives.
- `Tooltip`, `HoverCard` — simpler hover/focus overlays.
- `Drawer`, `Sheet`, `SlideOutDrawer`, `FloatingPanel` — other overlay patterns.

---

Lily™ and Lily Design System™ are trademarks.
