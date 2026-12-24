# Form

A form wrapper around the native HTML `<form>` element with accessible labelling, automatic submit default prevention, and reset support. Simplifies form handling by intercepting the submit event and calling `event.preventDefault()` before passing the event to the consumer.

## What it is

A Svelte 5 component that renders a `<form>` element with `aria-label`, attaches an internal submit handler that calls `event.preventDefault()` before invoking the consumer's `onsubmit`, and forwards the `onreset` callback directly.

## What it does

- Renders `<form class="form ..." aria-label={label}>` wrapping the `children` snippet.
- Wraps the consumer `onsubmit` in a handler that first calls `event.preventDefault()`, then calls the consumer callback with the original `SubmitEvent`.
- Forwards `onreset` directly to the `<form>` element without modification.
- Spreads any additional HTML attributes onto the `<form>` element.

## When to use it

- Any single-page app form where `event.preventDefault()` is the default behaviour you want.
- Forms that need an accessible name for screen readers to describe their purpose.
- As the outer container in the Form → Field → Input composition pattern.

## When not to use it

- Server-rendered forms where native full-page submit is required. Use a raw `<form>` and handle submission server-side.
- Forms that should not prevent default. The internal handler always calls `preventDefault()`.
- Inline editing without a full form submit. Use `InlineEditForm` or direct input components.
- Filtering without a submit lifecycle. Use `DataFilterForm`.

## How to use it

Import the component, name the form with `label` or `aria-labelledby`, and supply an `onsubmit` handler that receives the `SubmitEvent` (already prevented). Compose inputs and buttons as children.

## Props

- `class` (string, optional) - CSS class appended after the base `form` class.
- `label` (string, optional) - Accessible name for the form via `aria-label`.
- `onsubmit` ((event: SubmitEvent) => void, optional) - Submit callback. The form prevents navigation before calling the handler.
- `onreset` ((event: Event) => void, optional) - Reset callback.
- `children` (Snippet, required) - Form content.
- `...restProps` - Additional HTML attributes spread onto the `<form>` element.

## Usage

Use `event.currentTarget` to read the submitted form. If an earlier listener cancels submission, the form skips `onsubmit`. Otherwise the callback receives the original event after the form prevents page navigation.

```svelte
<script lang="ts">
  import Form from "./Form.svelte";
  let approved = $state(false);
  let saved = $state("");
</script>

<Form
  label="Profile"
  onsubmitcapture={(event) => {
    if (!approved) event.preventDefault();
  }}
  onsubmit={(event) => {
    saved = String(new FormData(event.currentTarget).get("name") ?? "");
  }}
>
  <label
    >Display name <input
      name="name"
      required
    /></label
  >
  <label
    ><input
      type="checkbox"
      bind:checked={approved}
    /> Confirm changes</label
  >
  <button type="submit">Save</button>
</Form>
<p role="status">{saved}</p>
```

```svelte
<script lang="ts">
  import Form from "./Form.svelte";
  import Field from "../Field/Field.svelte";
  import TextInput from "../TextInput/TextInput.svelte";
  let saved = $state(false);
</script>

<Form
  label="Contact"
  onsubmit={() => (saved = true)}
>
  <Field label="Name">
    {#snippet children({ id })}<TextInput
        {id}
        name="name"
        required
      />{/snippet}
  </Field>
  <Field label="Email">
    {#snippet children({ id })}<input
        {id}
        type="email"
        name="email"
        required
      />{/snippet}
  </Field>
  <button type="submit">Save</button>
</Form>
<p role="status">{saved ? "Contact saved" : ""}</p>
```

```svelte
<script lang="ts">
  import Form from "./Form.svelte";
  let email = $state("");
</script>

<Form
  label="Account"
  onsubmit={(event) => {
    email = String(new FormData(event.currentTarget).get("email") ?? "");
  }}
>
  <label
    >Email <input
      type="email"
      name="email"
      required
      autocomplete="email"
    /></label
  >
  <button type="submit">Review</button>
</Form>
{#if email}<p>Confirm address: {email}</p>{/if}
```

```svelte
<script lang="ts">
  import Form from "./Form.svelte";
  let query = $state("");
  let applied = $state("");

  function applyFilters() {
    applied = query;
  }
  function clearFilters() {
    query = "";
    applied = "";
  }
</script>

<Form
  label="Search filters"
  onsubmit={applyFilters}
  onreset={clearFilters}
>
  <input
    name="query"
    aria-label="Search terms"
    bind:value={query}
  />
  <button type="submit">Apply</button>
  <button type="reset">Clear</button>
</Form>
<p role="status">{applied}</p>
```

```svelte
<script lang="ts">
  import Form from "./Form.svelte";
  import ErrorSummary from "../ErrorSummary/ErrorSummary.svelte";
  import { tick } from "svelte";
  let invalid = $state(false);
  let name = $state("");
  let summary: { focus(): void } | undefined = $state();
</script>

<Form
  label="Signup"
  onsubmit={async () => {
    invalid = !name.trim();
    if (invalid) {
      await tick();
      summary?.focus();
    }
  }}
>
  {#if invalid}
    <ErrorSummary
      title="There is a problem"
      bind:this={summary}
    >
      <ul><li><a href="#signup-name">Enter your name</a></li></ul>
    </ErrorSummary>
  {/if}
  <label
    >Name <input
      id="signup-name"
      name="name"
      bind:value={name}
      aria-invalid={invalid || undefined}
    /></label
  >
  <button type="submit">Submit</button>
</Form>
```

```svelte
<script lang="ts">
  import Form from "./Form.svelte";
  let filename = $state("");
</script>

<Form
  label="Upload"
  method="post"
  enctype="multipart/form-data"
  onsubmit={(event) => {
    const file = new FormData(event.currentTarget).get("file");
    filename = file instanceof File ? file.name : "";
  }}
>
  <label
    >Choose a file <input
      type="file"
      name="file"
      required
    /></label
  >
  <button type="submit">Review file</button>
</Form>
<p role="status">{filename}</p>
```

## Accessibility

- `aria-label` describes the form's purpose to assistive technology.
- Native `<form>` Enter-to-submit behaviour is preserved (Enter in a text input submits the form).
- `preventDefault` on submit keeps users on-page; consumers are responsible for feedback (live regions, error messages).
- Use `Field`, `Label`, `Hint`, and `ErrorMessage` inside the form for accessible per-input wiring.

## Related components

- `Field` - wraps a label, input, hint, and error message for a single form control.
- `Fieldset` - groups related fields with a legend.
- `ErrorSummary` - summary of all validation errors.
- `ErrorMessage` - per-field error message.
- `DataFilterForm` - a form specialised for data filtering.
- `InlineEditForm` - form wrapper for inline editing.

---

Lily™ and Lily Design System™ are trademarks.
