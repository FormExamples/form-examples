# Combobox

A headless combobox that combines a text input with a dropdown listbox for autocomplete or type-ahead experiences. The `value` (input text) and `open` (dropdown visibility) are both bindable. Escape closes the dropdown.

Use `name` to submit the selected option’s value. Typing clears that selection. When you pass `form`, both the text input and the hidden field belong to that form. Resetting it restores the initial text and selection and closes the list. A new edit immediately after reset takes precedence, even when the text matches the initial value.

## What it is

Combobox renders a wrapper `<div>` containing:

- `<input type="text" role="combobox" aria-label aria-expanded aria-controls aria-autocomplete="list">`, and
- a persistent `<div role="listbox" id={listboxId} aria-label>` containing the consumer's options.

A unique `listboxId` is generated for the `aria-controls` relationship. Consumers implement filtering and option rendering themselves.

## What it does

- Renders an ARIA combobox input and an ARIA listbox.
- Two-way binds `value` (string) and `open` (boolean).
- Closes the listbox on Escape.
- Links input and listbox via `aria-controls`.

## When to use it

- Filtering a long list of options (countries, users, tags).
- Autocomplete search experiences where users type and select.
- Any input where suggestions should appear inline.

## When not to use it

- For a fully static dropdown — use `Select` or `SelectWithExtras`.
- For a command palette — use `Command`.
- For free text without suggestions — use `TextInput`.

## How to use it

Bind `value` for filtering. Bind `open` to control visibility. Render each result with `role="option"` and `aria-selected="false"`. The component handles clicks and keyboard selection. It uses `data-value` when present and otherwise uses the option text.

## Props

| Prop             | Type                        | Default            | Description                                                                                         |
| ---------------- | --------------------------- | ------------------ | --------------------------------------------------------------------------------------------------- |
| `class`          | `string`                    | `""`               | CSS class name appended to the base class.                                                          |
| `label`          | `string`                    | optional           | `aria-label` for both input and listbox.                                                            |
| `value`          | `string`                    | `""` (bindable)    | Current text input value.                                                                           |
| `open`           | `boolean`                   | `false` (bindable) | Whether the listbox is visible.                                                                     |
| `inputId`        | `string`                    | optional           | Links a visible label to the input.                                                                 |
| `labelledBy`     | `string`                    | optional           | IDs of visible text naming the input and list.                                                      |
| `describedBy`    | `string`                    | optional           | Description IDs, followed by any additional IDs in `aria-describedby`.                              |
| `invalid`        | `boolean`                   | `false`            | Marks the input as invalid.                                                                         |
| `selected`       | `string`                    | `""` (bindable)    | Chosen value, cleared by typing.                                                                    |
| `name`, `form`   | `string`                    | optional           | Submission name and form ID for the choice.                                                         |
| `onSelect`       | `(value: string) => void`   | optional           | Called when an option is chosen.                                                                    |
| `resultCount`    | `number`                    | optional           | Number of matches after filtering.                                                                  |
| `resultsLabel`   | `(count: number) => string` | optional           | Localized result count.                                                                             |
| `noResultsLabel` | `string`                    | optional           | Message for an empty result set.                                                                    |
| `statusDelay`    | `number`                    | `500`              | Milliseconds to wait before announcing results.                                                     |
| `children`       | `Snippet`                   | required           | Option elements rendered in the listbox.                                                            |
| `...restProps`   | `unknown`                   | —                  | Additional wrapper attributes. Field names, descriptions and validation attributes reach the input. |

## Usage

```svelte
<script lang="ts">
  import Combobox from "./Combobox.svelte";

  let value = $state("");
  let open = $state(false);
  const options = ["Apple", "Banana", "Cherry", "Date", "Elderberry"];
  let filtered = $derived(options.filter((o) => o.toLowerCase().includes(value.toLowerCase())));
</script>

<Combobox
  label="Pick a fruit"
  bind:value
  bind:open
>
  {#each filtered as option}
    <div
      role="option"
      aria-selected="false"
    >
      {option}
    </div>
  {/each}
</Combobox>
```

```svelte
<script lang="ts">
  import Combobox from "./Combobox.svelte";

  const cities = ["London", "Lyon", "Lisbon"];
  let q = $state("");
  const matches = $derived(cities.filter((city) => city.toLowerCase().includes(q.toLowerCase())));
</script>

<Combobox
  aria-label="City"
  bind:value={q}
  resultCount={matches.length}
  resultsLabel={(count) => (count === 1 ? "1 city" : count + " cities")}
  noResultsLabel="No matching cities"
>
  {#each matches as city}
    <div
      role="option"
      aria-selected="false"
    >
      {city}
    </div>
  {/each}
</Combobox>
```

```svelte
<script lang="ts">
  import Combobox from "./Combobox.svelte";

  let open = $state(false);
  let value = $state("");
</script>

<Combobox
  label="Tags"
  bind:value
  bind:open
>
  <div
    role="option"
    aria-selected="false"
  >
    design
  </div>
  <div
    role="option"
    aria-selected="false"
  >
    svelte
  </div>
  <div
    role="option"
    aria-selected="false"
  >
    accessibility
  </div>
</Combobox>

<button
  type="button"
  onclick={() => (open = !open)}>Toggle dropdown</button
>
```

```svelte
<script lang="ts">
  import Combobox from "./Combobox.svelte";

  let value = $state("");
  let open = $state(false);
  const items = ["Alpha", "Beta", "Gamma"];
</script>

<Combobox
  label="Phase"
  bind:value
  bind:open
>
  {#each items as item}
    <div
      role="option"
      aria-selected="false"
    >
      {item}
    </div>
  {/each}
</Combobox>
```

## Accessibility

- `role="combobox"` on the input, `role="listbox"` on the dropdown, linked by `aria-controls`.
- `aria-expanded` reflects `open`.
- `aria-autocomplete="list"` tells assistive tech that suggestions come via a list.
- Give the input an accessible name. If `inputId`, `label` and `labelledBy` are absent, the field and list use `aria-label` or `aria-labelledby`.
- Focus stays in the input. Arrow keys highlight available options, Enter selects one, and Escape closes the dropdown. Keep empty-state messages outside the option list so they cannot be chosen.

## Related components

- `Command` — search-focused command palette variant.
- `Listbox` — standalone selectable list.
- `Select`, `SelectWithExtras` — `<select>`-based alternatives.

---

Lily™ and Lily Design System™ are trademarks.
