# HoverCard

A descriptive preview associated with a focusable trigger.

## What it is

A Svelte 5 component that renders a `<div>` with `role="tooltip"` and `popover="manual"`. The consumer supplies positioning styles.

## What it does

- Keeps the card mounted while closed, preserving child state and a stable ID.
- Shows it in the top layer while open. Where the Popover API is unavailable, it toggles `hidden`.
- Synchronizes `bind:open` on native `toggle` events and forwards the event to `ontoggle`.
- Leaves trigger interactions, Escape and outside clicks to the consumer.

## When to use it

- User profile previews shown on hover over an avatar or name.
- Link previews or term definitions on hover/focus.
- Contextual help surfaces triggered by a question-mark button.

## When not to use it

- For a short descriptive tooltip where the consumer wants automatic positioning. Use `Tooltip`.
- For click-triggered floating menus. Use `Popover` or `DropdownMenu`.
- For full modal dialogs. Use `Dialog` or `AlertDialog`.
- For persistent contextual panels. Use `Popover` or `FloatingPanel`.

## How to use it

Bind `open` to consumer state, and toggle it from the trigger's `onmouseenter`/`onmouseleave`/`onfocus`/`onblur` (or `onclick`) events. Wire the trigger to the card via `aria-describedby` pointing at an id you set on the card.

## Props

- `class` (string, optional) - CSS class appended after the base `hover-card` class.
- `label` (string, required) - Accessible name via `aria-label`.
- `open` (boolean, default `false`) - Whether the card is visible. Bindable via `bind:open`.
- `children` (Snippet, required) - Card content.
- `...restProps` - Additional HTML attributes spread onto the `<div>`.

## Usage

Keep the content descriptive. Use a shared pointer target for the link and its card so that moving onto the card keeps it open. Escape dismisses the preview without moving focus.

```svelte
<script lang="ts">
  import HoverCard from "./HoverCard.svelte";
  const id = $props.id();
  let open = $state(false);
  let focused = false;
  let hovered = false;
  $effect(() => {
    if (!open) return;
    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.defaultPrevented) {
        event.preventDefault();
        open = false;
      }
    }
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  });
</script>

<div
  role="presentation"
  onpointerenter={(event) => {
    if (event.pointerType !== "touch") {
      hovered = true;
      open = true;
    }
  }}
  onpointerleave={() => {
    hovered = false;
    if (!focused) open = false;
  }}
>
  <a
    href="/people/lee"
    aria-describedby={id}
    onfocus={() => {
      focused = true;
      open = true;
    }}
    onblur={() => {
      focused = false;
      if (!hovered) open = false;
    }}>Lee</a
  >
  <HoverCard
    {id}
    bind:open
    label="Project editor">Project editor</HoverCard
  >
</div>
```

## Accessibility

- `role="tooltip"` marks the element as supplementary descriptive content.
- `aria-label` names the content.
- Consumers should link the trigger to the card via `aria-describedby`.
- Keep links, buttons and other interactive controls outside the tooltip.
- Consumer manages Escape-to-close and focus/hover event wiring.

## Related components

- `Tooltip` - shorter tooltip popups.
- `Popover` - click-triggered floating content.
- `FloatingPanel` - generic floating region container.
- `Popup` - temporary overlay content.
- `Dialog` / `AlertDialog` - modal dialogs.

---

Lily™ and Lily Design System™ are trademarks.
