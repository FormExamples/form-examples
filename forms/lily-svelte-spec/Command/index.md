# Command

A headless command palette that provides a searchable list of actions or items. It renders a search region containing a text input and a listbox for results. The search `value` is bindable so consumers can filter results dynamically.

## What it is

Command renders:

- `<div role="search" aria-label={label}>` as the outer region,
- `<input type="search" aria-label={label} autocomplete="off" bind:value>` for search, and
- `<div role="listbox" aria-label={label}>` for results.

The consumer provides filtering and item rendering.

## What it does

- Renders a search landmark containing a search input and a listbox.
- Two-way binds `value` for the search text.
- Sets `autocomplete="off"` so browser autocomplete does not interfere.

## When to use it

- Ctrl+K style quick-launch command palettes.
- Searchable menus, action runners.
- Searchable list pickers where search is the primary interaction.

## When not to use it

- Free text suggestions inline with another form — use `Combobox`.
- Static dropdown selects — use `Select`.
- Menu triggered from a button — use `DropdownMenu`.

## How to use it

Bind `value` to filter your command list. Give each result `role="option"`, `aria-selected="false"` and a click handler. Keep help and empty-state text outside the list so that users cannot select it.

## Props

| Prop           | Type      | Default         | Description                                             |
| -------------- | --------- | --------------- | ------------------------------------------------------- |
| `class`        | `string`  | `""`            | CSS class name appended to the base class.              |
| `label`        | `string`  | required        | `aria-label` for the search region, input, and listbox. |
| `placeholder`  | `string`  | `undefined`     | Search input placeholder.                               |
| `value`        | `string`  | `""` (bindable) | Current search text.                                    |
| `children`     | `Snippet` | required        | Items inside the listbox.                               |
| `...restProps` | `unknown` | —               | Additional attributes spread onto the outer `<div>`.    |

## Usage

```svelte
<script lang="ts">
  import Command from "./Command.svelte";

  let q = $state("");
  let lastAction = $state("");
  const commands = ["New file", "Open file", "Save"];
  const filtered = $derived(
    commands.filter((item) => item.toLowerCase().includes(q.toLowerCase())),
  );
</script>

<Command
  label="File actions"
  placeholder="Search commands"
  bind:value={q}
>
  {#each filtered as item (item)}
    <button
      type="button"
      role="option"
      aria-selected="false"
      tabindex="-1"
      onclick={() => (lastAction = item)}
    >
      {item}
    </button>
  {/each}
</Command>
<p role="status">{filtered.length ? lastAction : "No matching actions"}</p>
```

## Accessibility

- `role="search"` wraps the input and listbox as a landmark.
- `role="listbox"` names the results container.
- Focus stays on the search input. Up and Down wrap through available results. Enter activates the highlighted command. Escape clears the highlight.
- Replacing the query clears the old highlight. Resetting the form also restores the initial query without activating a command. A new edit immediately after reset takes precedence, even when the text matches the initial query.

## Related components

- `Combobox` — inline text input with suggestions.
- `Menu`, `DropdownMenu`, `ContextMenu` — action lists with different triggers.
- `SearchInput` — bare search input.

---

Lily™ and Lily Design System™ are trademarks.
