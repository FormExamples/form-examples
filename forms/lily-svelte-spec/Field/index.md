# Field

A form field wrapper that pairs a visible label with a form control, optional description text, a required indicator, and an inline error message.

## What it is

`Field` is a headless composition primitive for labelling and describing a form control. It renders a `<div>` containing a `<label for>`, optional `<p>` description, the consumer-provided form control (passed as children), and an optional `<p role="alert">` error message. Both description and error elements are rendered only when their corresponding props are set.

## What it does

- Renders a wrapping `<div data-required>`.
- Renders `<label for={fieldId}>{label}<span aria-hidden>*</span></label>`.
- Renders an optional `<p id={descId}>{description}</p>`.
- Renders the child control via `{@render children()}`.
- Renders an optional `<p id={errorId} role="alert">{error}</p>`.
- Auto-generates `fieldId`, `descId`, `errorId` via `$derived()` when `inputId` is not provided.

## When to use it

- Wrapping any form control (text input, select, checkbox, text-area-input, date input, custom widget).
- When you want a canonical label/description/error layout with accessible IDs wired up.
- Within a broader `Form` composition.

## When not to use it

- When you only need a label without description or error. A plain `<label>` works.
- For fieldset-level grouping of related controls. Use `Fieldset` instead.
- For the error summary at the top of a form. Use `ErrorSummary`.

## How to use it

Render the control in Field's `children` snippet and give it the id Field's label points at. Field then links the rest
itself (tasks.md P96-T46): the description and error ids go first in the control's `aria-describedby`, followed by any
ids you put there (a character counter's), and `aria-invalid="true"` goes on it while an error is shown. This works for a
native control and for a Lily component's inner control, such as `Combobox`'s input by its `inputId`. Field sets them in
the browser; for server-rendered HTML that has them before any script runs, also spread `describedBy` and `invalid`, as
the usage examples below do. Field generates the id, so do not give the control one of your own (or pass `inputId` to
choose it). A native control works best; a Lily input component that renders its own label (`TextInput`)
would label the control twice.

```svelte
<script lang="ts">
  import Field from "./Field.svelte";
  let name = $state("");
</script>

<Field
  label="Name"
  description="Enter your full name"
>
  {#snippet children(f)}
    <input
      id={f.id}
      name="name"
      autocomplete="name"
      bind:value={name}
    />
  {/snippet}
</Field>
```

The examples in `Field.svelte`'s header comment are rendered by `browser-tests/field-examples.browser.ts`, which checks
that each label is the control's label (`label.control`), that a click on it focuses the control, and the accessible
name and description.

## Props

| Prop            | Type                                      | Default     | Description                                                                      |
| --------------- | ----------------------------------------- | ----------- | -------------------------------------------------------------------------------- |
| `class`         | `ClassValue`                              | `""`        | CSS class appended to the base class.                                            |
| `label`         | `string`                                  | required    | Visible label text.                                                              |
| `description`   | `string`                                  | `undefined` | Helper text below the label.                                                     |
| `error`         | `string`                                  | `undefined` | Error message, after the control (or before it, with `errorPosition="before"`).  |
| `errorPrefix`   | `string`                                  | `undefined` | Words read before the error ("Error:"), in `field-error-prefix` for CSS to hide. |
| `errorPosition` | `"before" \| "after"`                     | `"after"`   | Where the error sits.                                                            |
| `describedBy`   | `string`                                  | `undefined` | More ids that describe the control, such as a character counter's.               |
| `required`      | `boolean`                                 | `false`     | Sets `data-required`; put native `required` on the control yourself.             |
| `requiredText`  | `string`                                  | `undefined` | Your words after a required field's label, such as "(required)"; no asterisk.    |
| `optionalText`  | `string`                                  | `undefined` | Your words after an optional field's label, such as "(optional)".                |
| `as`            | `"div" \| "fieldset"`                     | `"div"`     | `"fieldset"` for a group of controls: the label becomes the `<legend>`.          |
| `inputId`       | `string`                                  | `undefined` | The control's id; generated when absent.                                         |
| `children`      | `Snippet<[{ id, describedBy, invalid }]>` | required    | The control, given its id, description ids and invalid state.                    |
| `...rest`       | HTML attributes                           | —           | Passed to the root element.                                                      |

## Usage

### 1. Required, with an error

```svelte
<Field
  label="Email"
  required
  requiredText="(required)"
  errorPrefix="Error:"
  error="Enter an email address"
>
  {#snippet children(f)}
    <input
      id={f.id}
      type="email"
      name="email"
      required
      aria-describedby={f.describedBy}
      aria-invalid={f.invalid || undefined}
    />
  {/snippet}
</Field>
```

### 2. A select

```svelte
<Field label="Country">
  {#snippet children(f)}
    <select
      id={f.id}
      name="country"
      aria-describedby={f.describedBy}
      bind:value={country}
    >
      <option value="gb">United Kingdom</option>
      <option value="es">Spain</option>
    </select>
  {/snippet}
</Field>
```

### 3. A group of radios

```svelte
<Field
  as="fieldset"
  label="Contact by"
  description="Choose one"
>
  <label
    ><input
      type="radio"
      name="contact"
      value="email"
    /> Email</label
  >
  <label
    ><input
      type="radio"
      name="contact"
      value="phone"
    /> Phone</label
  >
</Field>
```

## Accessibility

- `<label for={id}>` names the control, and the same id reaches the control through the snippet, so a click on the label
  focuses it. With `as="fieldset"` the label is the `<legend>` and names the group.
- The description and the error describe the control through `aria-describedby` (the fieldset, for a group).
- The error is static text, not `role="alert"`: several fields failing at once would each interrupt. On submit, move focus
  to the `ErrorSummary`.
- No asterisk: `requiredText` is read with the label, so "required" is never a symbol or colour alone.
- `data-required` and `data-invalid` expose the state for consumer CSS.

## Related components

- `Fieldset` — groups related fields with a `<legend>`.
- `ErrorSummary` — summary of all form errors at the top of the form.
- `ErrorMessage`, `Hint`, `Label` — lower-level pieces.
- `Form` — top-level form wrapper.

---

Lily™ and Lily Design System™ are trademarks.
