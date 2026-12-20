# TreeSelect

A select dropdown showing a tree of hierarchical options. This headless Svelte component renders a trigger button with `role="combobox"` and a tree panel.

## How it works

The native button carries `role="combobox"`. Its `aria-controls` points to a stable panel ID, including during server rendering. The panel uses a manual popover where supported and `hidden` elsewhere.

Click or press Arrow Down to open on the selected item or the first available item. Use Up and Down to move between items, Right and Left to open and close branches, and Enter or Space to choose. The horizontal keys reverse in right-to-left layouts. Escape closes and returns focus to the trigger.

## When to use it

- Selecting from a hierarchy (categories, organizational units) where the visible label can show the path.
- Multi-selecting nested items.

## When not to use it

- For a flat dropdown, use `Select` or `Combobox`.
- For path picking that always shows each level, use `Cascader`.

## Props

- `class` — string, default `""`. CSS class appended to `tree-select`.
- `label` — string, optional when named by a visible label.
- `inputId` connects the trigger to a matching `<label for>`.
- `labelledBy` references existing text. When these props and `label` are absent, the trigger uses `aria-label` or `aria-labelledby`.
- `aria-describedby`, `aria-invalid` and `aria-errormessage` reach the trigger.
- `expanded` — boolean, default `false`, bindable. Whether the tree panel is open.
- `disabled` — boolean, default `false`. Closes an open panel and disables the trigger. Enabling it again leaves the panel closed.
- `multiple` — boolean, default `false`. Sets `data-multiple="true"` when true; the tree receives `aria-multiselectable` on opening.
- `placeholder` — string, optional.
- `value` — string, optional. Display value.
- `onclick` — `(event: MouseEvent) => void`, optional. Runs before the toggle. Call `preventDefault()` to cancel the click.
- `onSelect` receives `value`, the full `path`, and all `selected` values.
- `children` — `Snippet`, optional. Tree content (typically `TreeNav`/`TreeList`).
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Usage

Bind `expanded` to follow changes. The trigger already toggles the panel. Multiple selection keeps it open.

```svelte
<script lang="ts">
  import TreeSelect from "./TreeSelect.svelte";
  let expanded = $state(false);
  let value = $state<string>();
</script>

<TreeSelect
  multiple
  label="Topics"
  placeholder="Choose topics"
  onSelect={({ selected }) => (value = selected.join(", ") || undefined)}
  {value}
  bind:expanded
>
  <ul
    role="tree"
    aria-label="Topics"
  >
    <li
      role="treeitem"
      aria-selected="false"
      tabindex="-1"
    >
      Arts
    </li>
    <li
      role="treeitem"
      aria-selected="false"
      tabindex="-1"
    >
      Science
    </li>
  </ul>
</TreeSelect>
```

## Accessibility

- `role="combobox"` with `aria-haspopup="tree"`, `aria-expanded`, and `aria-label`.
- `data-multiple="true"` set only when `multiple=true` (not `aria-multiselectable`, which is invalid on a combobox).
- Native `<button>` trigger handles Tab/Enter/Space.

## Related components

- `Cascader` — multi-level dropdown that emphasizes the path.
- `Select` — flat single-select.
- `Combobox` — text input with filtering.

## References

- Ant Design TreeSelect: https://ant.design/components/tree-select
- WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/

---

Lily™ and Lily Design System™ are trademarks.
