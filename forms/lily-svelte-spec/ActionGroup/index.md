# ActionGroup

A group of action buttons that can collapse to an overflow menu when space is constrained.

## What it is

A headless Svelte 5 component that renders a `<div role="group">` with an `aria-label`, plus an optional overflow trigger and overflow menu container. Inspired by Adobe Spectrum's ActionGroup.

## What it does

- Renders the visible buttons via `children`.
- When the named `overflow` snippet is provided, also renders an overflow trigger `<button>` (with `aria-haspopup="menu"`, `aria-expanded`, and `aria-label`) and a `<div class="action-group-overflow-menu">` that opens as a native popover. Without the Popover API it uses `hidden`.
- Calls `onOverflowToggle` when the trigger is clicked.

## When to use it

- A horizontal cluster of related actions where some may need to collapse on narrow viewports.

## When not to use it

- For a contextual selection bar, use `ActionBar`.
- For a permanent toolbar, use `ToolBar`.
- For a button group without overflow, use `ButtonGroup`.

## Props

- `class` — string, default `""`.
- `label` — string, **required**. `aria-label` for the group.
- `overflowOpen` — boolean, default `false`.
- `overflowLabel` — string, optional. Accessible name for the overflow trigger. A blank or missing value uses the group label. Provide a distinct name such as “More editing actions” when possible.
- `onOverflowToggle` — `(event: MouseEvent) => void`, optional. Call `preventDefault()` to cancel the toggle.
- `children` — `Snippet`, optional. Visible action buttons.
- `overflow` — `Snippet`, optional. Overflow menu content.

## Usage

```svelte
<script lang="ts">
  import ActionGroup from "./ActionGroup.svelte";
  import Menu from "../Menu/Menu.svelte";

  let open = $state(false);
</script>

<ActionGroup
  label="Editing actions"
  bind:overflowOpen={open}
  overflowLabel="More actions"
>
  <button type="button">Cut</button>
  <button type="button">Copy</button>
  <button type="button">Paste</button>

  {#snippet overflow()}
    <Menu label="More actions">
      <button
        type="button"
        role="menuitem">Find</button
      >
      <button
        type="button"
        role="menuitem">Replace</button
      >
    </Menu>
  {/snippet}
</ActionGroup>
```

## Accessibility

- Tab enters the group once. Arrow keys, Home and End move between available controls. If the entry point disappears or becomes disabled, Tab reaches the first available control, including the overflow trigger.

- `role="group"` with `aria-label` describes the action cluster.
- Overflow trigger uses `aria-haspopup="menu"` and `aria-expanded` per WAI-ARIA Button + Menu patterns.
- Opening with the keyboard focuses the first available menu item. Selecting an item closes the menu and returns focus to the trigger unless the action moved focus elsewhere.
- Escape and outside presses also dismiss the menu without the Popover API. Use `preventDefault()` on an item click to keep the menu open.

## Related components

- `ActionBar` — contextual selection toolbar.
- `ButtonGroup` — simple button cluster (no overflow).
- `Menu` — full menu component.
- `ToolBar` — permanent toolbar.

## References

- Adobe Spectrum ActionGroup: https://spectrum.adobe.com/page/action-group/
- WAI-ARIA Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/button/

---

Lily™ and Lily Design System™ are trademarks.
