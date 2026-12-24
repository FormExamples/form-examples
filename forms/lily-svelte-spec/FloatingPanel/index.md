# FloatingPanel

A named floating region for contextual controls or information.

## What it is

A Svelte 5 component that renders a `<div>` with `role="region"` and `popover="manual"`. The consumer supplies positioning styles.

## What it does

- Keeps the panel mounted while closed, preserving child state and a stable ID.
- Shows it in the top layer while open. Where the Popover API is unavailable, it toggles `hidden`.
- Synchronizes `bind:open` on native `toggle` events and forwards the event to `ontoggle`.
- Leaves trigger interactions, Escape and outside clicks to the consumer.

## When to use it

- Building custom popovers, dropdown menus, or tooltip-style surfaces with consumer-controlled positioning.
- Filters that should keep their values when the panel closes.
- Contextual help panels, filter panels, or option sheets anchored to a trigger.

## When not to use it

- For modal dialogues that trap focus and require user acknowledgement. Use `Dialog` or `AlertDialog`.
- For a hover-triggered tooltip with built-in `role="tooltip"` semantics. Use `HoverCard` or `Tooltip`.
- For a side panel that slides in from a screen edge. Use `Drawer`, `Sheet`, or `SlideOutDrawer`.
- For a dropdown list with filtering. Use `Combobox`.

## How to use it

Manage an `open` boolean in consumer state. Render `FloatingPanel` next to its trigger and toggle `open` from the trigger's events. The component itself does not manage focus, Escape-to-close, or outside-click.

## Props

- `class` (string, optional) - CSS class appended after the base `floating-panel` class.
- `open` (boolean, default `false`) - Whether the panel is visible. Bindable via `bind:open`.
- `label` (string, required) - Accessible name applied via `aria-label`.
- `children` (Snippet, required) - Panel content.
- `...restProps` - Additional HTML attributes spread onto the `<div>`.

## Usage

The panel keeps its children mounted. Close it and reopen it to see that the checkbox retains its value. The Done button returns focus to the trigger.

```svelte
<script lang="ts">
  import FloatingPanel from "./FloatingPanel.svelte";
  const id = $props.id();
  let open = $state(false);
  let trigger: HTMLButtonElement;
  function close() {
    open = false;
    trigger.focus();
  }
</script>

<button
  type="button"
  bind:this={trigger}
  aria-controls={id}
  aria-expanded={open}
  onclick={() => (open = !open)}>Filters</button
>
<FloatingPanel
  {id}
  bind:open
  label="Filters"
>
  <label><input type="checkbox" /> Available now</label>
  <button
    type="button"
    onclick={close}>Done</button
  >
</FloatingPanel>
```

## Accessibility

- `role="region"` marks the panel as a landmark region.
- `aria-label` names that region.
- Consumers are responsible for focus management (moving focus in/out, Escape-to-close, outside-click).
- While closed, the panel stays mounted and its controls leave the tab order.

## Related components

- `HoverCard` - hover/focus-driven tooltip with `role="tooltip"`.
- `Tooltip` - short descriptive text popup.
- `Popover` - floating content anchored to a trigger.
- `Popup` - temporary overlay above page content.
- `Dialog` / `AlertDialog` - modal dialogs.
- `Drawer` / `Sheet` / `SlideOutDrawer` - edge-anchored panels.

---

Lily™ and Lily Design System™ are trademarks.
