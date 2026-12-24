# Cascader

A multi-level dropdown for selecting a value from a hierarchy. This headless Svelte component renders a trigger button with combobox semantics and a panel that consumers fill with nested option lists.

## How it works

The native button carries `role="combobox"`. Its `aria-controls` points to a stable panel ID, including during server rendering. The panel uses a manual popover where supported and `hidden` elsewhere.

Click or press Arrow Down to open on the selected item or the first available item. Use Up and Down to move between items, Right and Left to open and close branches, and Enter or Space to choose. The horizontal keys reverse in right-to-left layouts. Escape closes and returns focus to the trigger.

## When to use it

- Selecting a value from a deep hierarchy (e.g., country → state → city, category trees).
- When showing the path of selected values is important.

## When not to use it

- For a flat list of options, use `Select` or `Combobox`.
- For multi-select within a single tree, use `TreeSelect`.

## Props

- `class` — string, default `""`. CSS class appended to `cascader`.
- `label` — string, optional when named by a visible label.
- `inputId` connects the trigger to a matching `<label for>`.
- `labelledBy` references existing text. When these props and `label` are absent, the trigger uses `aria-label` or `aria-labelledby`.
- `aria-describedby`, `aria-invalid` and `aria-errormessage` reach the trigger.
- `expanded` — boolean, default `false`, bindable. Whether the panel is open. Opening it through the binding also applies the tree’s collapsed branch states.
- `disabled` — boolean, default `false`. Closes an open panel and disables the trigger. Enabling it again leaves the panel closed.
- `placeholder` — string, optional. Placeholder text on the trigger when no value is selected.
- `value` — string, optional. Display value (consumer formats the path).
- `onclick` — `(event: MouseEvent) => void`, optional. Runs before the toggle. Call `preventDefault()` to cancel the click.
- `onSelect` receives `value`, the full `path`, and all `selected` values.
- `children` — `Snippet`, optional. Panel content (typically nested option lists).
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Usage

Bind `expanded` to follow changes. The trigger already toggles the panel. Choosing a leaf closes the panel. Opening a branch closes its siblings.

```svelte
<script lang="ts">
  import Cascader from "./Cascader.svelte";
  let expanded = $state(false);
  let value = $state<string>();
</script>

<Cascader
  label="Location"
  placeholder="Choose a location"
  onSelect={({ path }) => (value = path.join(" / "))}
  {value}
  bind:expanded
>
  <ul
    role="tree"
    aria-label="Locations"
  >
    <li
      role="treeitem"
      aria-selected="false"
      tabindex="-1"
      aria-expanded="false"
      data-value="Scotland"
    >
      Scotland
      <ul
        role="group"
        hidden
      >
        <li
          role="treeitem"
          aria-selected="false"
          tabindex="-1"
        >
          Dundee
        </li>
        <li
          role="treeitem"
          aria-selected="false"
          tabindex="-1"
        >
          Perth
        </li>
      </ul>
    </li>
  </ul>
</Cascader>
```

## Accessibility

- `role="combobox"` with `aria-haspopup="tree"`, `aria-expanded`, and `aria-label`.
- Trigger is a native `<button>`, so Tab focuses it and Enter/Space activate it.
- Give the tree its own accessible label and each item a meaningful name.

## Related components

- `Select` — flat list dropdown.
- `Combobox` — text input with filterable list.
- `TreeSelect` — combobox showing a tree of options with optional multi-select.
- `DropdownMenu` — generic dropdown for actions.

## References

- Ant Design Cascader: https://ant.design/components/cascader
- WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/

---

Lily™ and Lily Design System™ are trademarks.
