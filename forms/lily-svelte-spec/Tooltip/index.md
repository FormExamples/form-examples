# Tooltip

A short description for a control. The `role="tooltip"` element stays mounted, so the trigger can reference it with `aria-describedby` even while it is hidden.

## What it does

- With `trigger` or `triggerId`, hover or keyboard focus shows the tooltip. Escape dismisses it without moving focus.
- The pointer can cross to the tooltip within 100 ms and keep it visible. A touch does not open it.
- Uses a manual popover where supported and the `hidden` attribute elsewhere.
- Without a trigger, the consumer controls visibility with `bind:visible`.

## When to use it

- Hover/focus tooltips that augment a control's label with a short description.
- Short explanations for icon-only buttons.
- Any place where the trigger element uses `aria-describedby` pointing at this tooltip's `id`.

## When not to use it

- Don't use it for required instructions — integrate that text into the UI or use `Hint` inside a `Field`.
- Don't use it for rich popover content — use `Popover` or `HoverCard`.
- Don't use it for form-field error messages — use `ErrorMessage`.
- Don't rely on it to appear on touch devices where hover doesn't exist — prefer visible hint text.

## How to use it

Give the tooltip an `id`. Reference that ID in the trigger’s `aria-describedby`. Set `triggerId` to the trigger’s ID in the same document or shadow root, or pass the element directly with `trigger`.

## Props

- `class` — string, optional. Extra CSS class appended to `tooltip`.
- `label` — string, required. The tooltip text content.
- `visible` — boolean, default `false`, bindable via `bind:visible`. Whether the tooltip is shown.
- `id` — string, optional. Used with `aria-describedby` on the trigger to link the tooltip.
- `triggerId` — string, optional. The trigger's id. The tooltip then shows on the trigger's hover and keyboard focus, stays while the pointer is on it, and Escape dismisses it (WCAG 1.4.13); a touch does not show it.
- `trigger` — HTMLElement, optional. The trigger element itself, for one with no id, in a portal or a shadow root; bind it with `bind:this`. It wins over `triggerId` and behaves the same.
- `...restProps` — any additional HTML attributes spread onto the `<div>`.

## Usage

Use `bind:this` for a trigger that can be replaced or removed.

```svelte
<script lang="ts">
  import Tooltip from "./Tooltip.svelte";

  let button: HTMLButtonElement | undefined = $state();
</script>

<button
  type="button"
  bind:this={button}
  aria-describedby="publish-tip">Publish</button
>
<Tooltip
  id="publish-tip"
  label="Publish to the public site"
  trigger={button}
/>
```

For a trigger with a stable ID, keep the trigger and tooltip in the same DOM tree.

```svelte
<script lang="ts">
  import Tooltip from "./Tooltip.svelte";
</script>

<button
  type="button"
  id="save"
  aria-describedby="draft-tip">Save draft</button
>
<Tooltip
  id="draft-tip"
  triggerId="save"
  label="Only you can see this draft."
/>
```

## Accessibility

- `role="tooltip"` identifies the popup for screen readers.
- The trigger's `aria-describedby` must reference the tooltip's `id` so assistive technology associates them.
- Tooltip itself does not receive focus — focus stays with the trigger.
- Handle Escape yourself if you control visibility without a trigger.
- Avoid placing essential information only in tooltips; surface it visibly when possible.

## Related components

- `Popover` — anchored floating content for richer UI.
- `HoverCard` — card content shown on hover.
- `Hint` — always-visible form-field guidance.
- `FloatingPanel` — floating panel above page content.

---

Lily™ and Lily Design System™ are trademarks.
