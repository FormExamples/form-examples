# InlineEditForm

A `<form>` wrapper for inline editing. Renders only when `editing` is `true`, submits on Enter, cancels on Escape.

## What it is

`InlineEditForm` is a headless form wrapper that appears only while `editing` is `true` and exits edit mode on cancel or, by default, on submit. It calls `event.preventDefault()` on submit so the consumer can handle saves without a page navigation. Escape toggles `editing` back to `false` and invokes `oncancel`.

## What it does

- Conditionally renders a `<form>` only when `editing` is `true`.
- Applies `aria-label` for the accessible name and `tabindex="-1"` for programmatic focus.
- Prevents navigation and calls `onsubmit`. Set `closeOnSubmit={false}` to keep the form open.
- Escape sets `editing = false` and calls `oncancel`. Composition and keys cancelled by a nested widget or your `onkeydown` handler leave the form open.

## When to use it

- Inline edit forms for records that need a proper submit/cancel lifecycle.
- Renaming items, editing profile fields, updating settings in place.
- Any edit flow where you want Enter to save and Escape to cancel.

## When not to use it

- For a single editable string. Use `Editable` instead.
- For page-level forms that persist visibility. Use `Form` directly.
- When you need a full modal surface. Use `Dialog` + `Form`.

## How to use it

Bind `editing` and handle `onsubmit`. Place any inputs and action buttons inside.

```svelte
<script lang="ts">
  import InlineEditForm from "./InlineEditForm.svelte";
  let editing = $state(false);
  function save(event: SubmitEvent) {
    /* … */
  }
</script>

<button
  type="button"
  onclick={() => (editing = true)}>Edit</button
>
<InlineEditForm
  label="Edit profile"
  bind:editing
  onsubmit={save}
>
  <input
    aria-label="Name"
    name="name"
  />
  <button type="submit">Save</button>
</InlineEditForm>
```

## Props

| Prop            | Type                           | Default     | Description                                                                                                                          |
| --------------- | ------------------------------ | ----------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `class`         | `string`                       | `""`        | CSS class appended to the base class.                                                                                                |
| `label`         | `string`                       | required    | Accessible name via `aria-label`.                                                                                                    |
| `editing`       | `boolean`                      | `false`     | Whether the form is in edit mode. Bindable.                                                                                          |
| `onsubmit`      | `(event: SubmitEvent) => void` | `undefined` | Called after a submit completes.                                                                                                     |
| `oncancel`      | `() => void`                   | `undefined` | Called when Escape cancels editing.                                                                                                  |
| `closeOnSubmit` | `boolean`                      | `true`      | Whether a submit leaves edit mode. With `false` the form stays open for a fresh draft, or a rejected value stays as typed (P96-T16). |
| `children`      | `Snippet`                      | required    | Form content (inputs, buttons).                                                                                                      |
| `...rest`       | `unknown`                      | —           | Additional HTML attributes on the `<form>`.                                                                                          |

## Usage

### 1. Basic inline edit form

```svelte
<script lang="ts">
  import InlineEditForm from "./InlineEditForm.svelte";
  let editing = $state(true);
  let result = $state("");
  let name = $state("Alice");
  function save(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    name = String(new FormData(event.currentTarget).get("name"));
    result = name;
  }
</script>

<InlineEditForm
  label="Edit profile"
  bind:editing
  onsubmit={save}
>
  <input
    name="name"
    value={name}
  />
  <button type="submit">Save</button>
</InlineEditForm>

<p role="status">{result}</p>
{#if !editing}<button
    type="button"
    onclick={() => (editing = true)}>Edit</button
  >{/if}
```

### 2. With explicit Cancel button and `oncancel`

```svelte
<script lang="ts">
  import InlineEditForm from "./InlineEditForm.svelte";
  let editing = $state(true);
  let result = $state("");
  let title = $state("Proposal");
  function rename(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    title = String(new FormData(event.currentTarget).get("title"));
    result = title;
  }
  function revert() {
    editing = false;
    result = title;
  }
</script>

<InlineEditForm
  label="Rename item"
  bind:editing
  onsubmit={rename}
  oncancel={revert}
>
  <input
    name="title"
    value={title}
  />
  <button type="submit">OK</button>
  <button
    type="button"
    onclick={revert}>Cancel</button
  >
</InlineEditForm>

<p role="status">{result}</p>
{#if !editing}<button
    type="button"
    onclick={() => (editing = true)}>Edit</button
  >{/if}
```

### 3. Inline toggle pattern

```svelte
<script lang="ts">
  import InlineEditForm from "./InlineEditForm.svelte";
  let editing = $state(false);
  let name = $state("Alice");
</script>

{#if !editing}
  <span>{name}</span>
  <button
    type="button"
    onclick={() => (editing = true)}>Edit</button
  >
{/if}
<InlineEditForm
  label="Edit name"
  bind:editing
  onsubmit={(e) => {
    name = new FormData(e.currentTarget).get("name") as string;
  }}
>
  <input
    name="name"
    value={name}
  />
  <button type="submit">Save</button>
</InlineEditForm>
```

### 4. Multiple fields

```svelte
<script lang="ts">
  import InlineEditForm from "./InlineEditForm.svelte";
  let editing = $state(true);
  let result = $state("");
  function save(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    result = Array.from(new FormData(event.currentTarget).values()).join(", ");
  }
</script>

<InlineEditForm
  label="Address"
  bind:editing
  onsubmit={save}
>
  <input
    aria-label="Street"
    name="street"
  />
  <input
    aria-label="City"
    name="city"
  />
  <input
    aria-label="Postcode"
    name="postcode"
  />
  <button type="submit">Save</button>
</InlineEditForm>

<p role="status">{result}</p>
{#if !editing}<button
    type="button"
    onclick={() => (editing = true)}>Edit</button
  >{/if}
```

### 5. Escape cancels

```svelte
<script lang="ts">
  import InlineEditForm from "./InlineEditForm.svelte";
  let editing = $state(true);
  let result = $state("");
</script>

<InlineEditForm
  label="Edit"
  bind:editing
  oncancel={() => (result = "Cancelled")}
>
  <input
    aria-label="Title"
    name="title"
  />
  <button type="submit">Save</button>
</InlineEditForm>
<!-- Pressing Escape sets editing=false and calls oncancel. -->

<p role="status">{result}</p>
{#if !editing}<button
    type="button"
    onclick={() => (editing = true)}>Edit</button
  >{/if}
```

## Accessibility

- `<form>` with `aria-label` names the form for assistive technology.
- `tabindex="-1"` allows focusing the form programmatically when entering edit mode.
- Enter submits natively from any child input; Escape cancels.

## Related components

- `Editable` — inline edit of a single string value.
- `Form`, `Field` — standard form composition primitives.
- `Dialog` — for full-screen modal edits.

---

Lily™ and Lily Design System™ are trademarks.
