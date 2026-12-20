# CheckListItem

A single item within a `CheckList`. It renders an `<li>` containing a `<label>` that wraps a native `<input type="checkbox">` and the item text. `checked` is bindable, `disabled`, `name` and `value` go on the checkbox, and an optional `description` sits after the label and describes the checkbox.

## What it is

CheckListItem is a Svelte 5 component rendering:

```html
<li>
  <label>
    <input
      type="checkbox"
      aria-describedby="…"
    />
    {children}
  </label>
  <span
    class="check-list-item-description"
    id="…"
    >{description}</span
  >
</li>
```

`checked` is bindable (tasks.md P96-T30): `bind:checked` follows the user's ticks back into the caller's state. The description
span and `aria-describedby` appear only when `description` is given; the description is outside the label, so it is read as a
description and is not part of the checkbox's name.

## What it does

- Renders an `<li>` wrapping a `<label>` wrapping an `<input type="checkbox">` and the children text.
- Binds `checked` to the checkbox, and applies `disabled`, `name` and `value` to it, so a ticked item is sent with a form.
- Renders `description`, when given, after the label and links it with `aria-describedby`.
- Spreads `restProps` onto the `<li>`.

Resetting the form restores the initial `checked` value and updates `bind:checked`. Cancelling the reset keeps the current choice.

## When to use it

- Inside a `CheckList` to show a checkable task, step, or option.
- For a larger click target (the `<label>` wraps the input and text).

## When not to use it

- Outside a `CheckList` — use `CheckboxInput` or wrap a plain checkbox with a `<label>`.
- For hierarchical items with children — use `TreeListItem`.

## How to use it

Place as a child of `CheckList`. Pass the item text as children.

## Props

| Prop           | Type      | Default  | Description                                                      |
| -------------- | --------- | -------- | ---------------------------------------------------------------- |
| `class`        | `string`  | `""`     | CSS class name, added to the `<li>` after `check-list-item`.     |
| `checked`      | `boolean` | `false`  | Whether the checkbox is checked. Bindable.                       |
| `disabled`     | `boolean` | `false`  | Whether the checkbox is disabled.                                |
| `name`         | `string`  | —        | The checkbox's form field name.                                  |
| `value`        | `string`  | —        | The checkbox's form value, sent when ticked.                     |
| `description`  | `Snippet` | —        | Text after the label, linked to the checkbox as its description. |
| `children`     | `Snippet` | required | Label content for the item.                                      |
| `...restProps` | `unknown` | —        | Additional attributes spread onto the `<li>`.                    |

## Usage

```svelte
<script lang="ts">
  import CheckList from "../CheckList/CheckList.svelte";
  import CheckListItem from "./CheckListItem.svelte";
</script>

<CheckList label="Onboarding tasks">
  <CheckListItem checked>Create account</CheckListItem>
  <CheckListItem>Set up profile</CheckListItem>
  <CheckListItem disabled>Invite team (admin only)</CheckListItem>
</CheckList>
```

```svelte
<script lang="ts">
  import CheckList from "../CheckList/CheckList.svelte";
  import CheckListItem from "./CheckListItem.svelte";
</script>

<CheckList label="Release checklist">
  <CheckListItem checked>Version bumped</CheckListItem>
  <CheckListItem checked>Changelog updated</CheckListItem>
  <CheckListItem>Tag pushed</CheckListItem>
</CheckList>
```

```svelte
<script lang="ts">
  import CheckList from "../CheckList/CheckList.svelte";
  import CheckListItem from "./CheckListItem.svelte";

  let tasks = $state([
    { id: "a", label: "Draft plan", done: true },
    { id: "b", label: "Share with team", done: false },
    { id: "c", label: "Collect feedback", done: false },
  ]);
</script>

<CheckList label="Today">
  {#each tasks as t (t.id)}
    <CheckListItem bind:checked={t.done}>{t.label}</CheckListItem>
  {/each}
</CheckList>
```

A list of ids instead of a flag per item, with a description, sent with a form (the SearchableChecklist composition in the
SvelteKit examples does this):

```svelte
<script lang="ts">
  import CheckList from "../CheckList/CheckList.svelte";
  import CheckListItem from "./CheckListItem.svelte";

  let { items } = $props();
  let selected = $state<string[]>([]);
  const toggle = (id: string, on: boolean) =>
    (selected = on ? [...selected, id] : selected.filter((s) => s !== id));
</script>

<CheckList>
  {#each items as item (item.id)}
    {#snippet itemDescription()}{item.owner}{/snippet}
    <CheckListItem
      name="roadmap"
      value={item.id}
      bind:checked={() => selected.includes(item.id), (on) => toggle(item.id, on)}
      description={itemDescription}
    >
      {item.label}
    </CheckListItem>
  {/each}
</CheckList>
```

## Accessibility

- The `<label>` wraps the checkbox and text, giving a larger hit target and associating the label with the input natively.
- Native `<input type="checkbox">` supports Tab focus and Space to toggle.
- `disabled` prevents interaction and is respected by keyboard, pointer, and assistive tech.
- The description is outside the `<label>`, so the checkbox's name stays short; `aria-describedby` reads it after the name.

## Related components

- `CheckList` — parent container.
- `CheckboxInput` — bare checkbox input.
- `TaskListItem` — task-tracking list item.

---

Lily™ and Lily Design System™ are trademarks.
