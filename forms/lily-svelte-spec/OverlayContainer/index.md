# OverlayContainer

A full-viewport overlay backdrop for modals and sheets. This headless Svelte component renders a `<div role="presentation">` whose `hidden` attribute is toggled with the `open` prop. The overlay contributes no styling itself — consumers provide backdrop appearance, fixed positioning, and z-index. The actual modal child should declare `role="dialog"`.

## What it is

A headless Svelte 5 component that renders a single `<div>` element. Category: overlays / modals.

## What it does

- Renders a `<div>` with the base class `overlay-container` plus consumer `class`.
- Applies `role="presentation"` so the overlay does not appear in the accessibility tree.
- Sets `data-open` and `aria-hidden` based on the `open` prop.
- Adds the native `hidden` attribute when `open` is false.
- Forwards `onclick`, including clicks that bubble from the content.
- Spreads `...restProps`.

## When to use it

- A backdrop behind a modal `Dialog` or `AlertDialog`.
- A backdrop behind a `Sheet` or `Drawer`.
- Any full-viewport interaction blocker.

## When not to use it

- For a non-modal popover, use `Popover` or `Popup`.
- For a tooltip, use `Tooltip`.
- For a transient toast notification, use `Toast`.

## Props

- `class` — string, default `""`. CSS class appended to `overlay-container`.
- `open` — boolean, default `false`. Whether the overlay is visible.
- `label` — string, optional. Accessible label.
- `onclick` — `(event: MouseEvent) => void`, optional. Native click handler.
- `children` — `Snippet`, required. Overlay content (typically a modal element).
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

Compare the click target with the backdrop before dismissing it. This lets people use buttons inside the surface without closing it. Closing the overlay hides its children and preserves their state. For a modal, use a dialog component that manages focus and Escape.

```svelte
<script lang="ts">
  import OverlayContainer from "./OverlayContainer.svelte";
  let open = $state(true);
  let saved = $state(false);
</script>

<OverlayContainer
  {open}
  onclick={(event) => {
    if (!event.defaultPrevented && event.target === event.currentTarget) open = false;
  }}
>
  <div
    role="dialog"
    aria-label="Draft"
  >
    <button
      type="button"
      onclick={() => (saved = true)}>Save draft</button
    >
    {#if saved}<p>Draft saved</p>{/if}
    <button
      type="button"
      onclick={() => (open = false)}>Close</button
    >
  </div>
</OverlayContainer>
{#if !open}<button
    type="button"
    onclick={() => (open = true)}>Reopen draft</button
  >{/if}
```

## Accessibility

- `role="presentation"` keeps the overlay itself out of the accessibility tree.
- `aria-hidden={!open}` mirrors the visible state.
- The `hidden` attribute removes the overlay from layout when closed.
- The actual modal child must manage focus trap and Escape key handling.

## Related components

- `Dialog` — modal or non-modal dialog window.
- `AlertDialog` — modal alert dialog requiring acknowledgment.
- `Sheet` — panel sliding in from a screen edge.
- `Drawer` — panel sliding in from the side.

## References

- WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- MDN `hidden` attribute: https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/hidden

---

Lily™ and Lily Design System™ are trademarks.
