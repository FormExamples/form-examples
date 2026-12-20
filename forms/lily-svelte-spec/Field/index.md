# Field

A form field wrapper that pairs a visible label with a form control, optional description text, a required indicator, and an inline error message.

## What it is

`Field` labels a single control by default. Use `as="fieldset"` to label a group of related controls with a legend.

## What it does

- Links the label to a control through a stable ID. Use the ID passed to the child snippet or choose one with `inputId`.
- Adds your `requiredText` or `optionalText` to the label when supplied.
- Links the description, inline error and extra instructions in that order, referencing each ID once.
- Shows the error as static text. Set `errorPosition="before"` to put it above the control.
- Marks the wrapper with `data-required` and `data-invalid` when applicable.

## When to use it

- Wrapping any form control (text input, select, checkbox, text-area-input, date input, custom widget).
- When you want a canonical label/description/error layout with accessible IDs wired up.
- Within a broader `Form` composition.

## When not to use it

- When you only need a label without description or error. A plain `<label>` works.
- For the error summary at the top of a form. Use `ErrorSummary`.

## How to use it

Give the control the ID passed to the `children` snippet. For a composite control such as `Combobox`, pass that ID as `inputId`. Field links the control to its description and error in the browser and applies `aria-invalid` while the error is shown. Include `describedBy` and `invalid` from the snippet in server-rendered HTML for the same behavior before hydration.

Use `describedBy` or `aria-describedby` for extra instructions. The default wrapper passes these IDs to the control. With `as="fieldset"` the fieldset receives them. If you give the wrapper div an explicit role, its `aria-describedby` stays on the wrapper and `describedBy` still describes the control.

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
<script lang="ts">
  import Field from "./Field.svelte";
</script>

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
<script lang="ts">
  import Field from "./Field.svelte";
  let country = $state("gb");
</script>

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
<script lang="ts">
  import Field from "./Field.svelte";
</script>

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
- Errors use static text to avoid multiple interruptions when validation fails. On submit, move focus to the `ErrorSummary`.
- Use `requiredText` to include the requirement in the accessible name.
- `data-required` and `data-invalid` expose the state for consumer CSS.

## Related components

- `Fieldset` — groups related fields with a `<legend>`.
- `ErrorSummary` — summary of all form errors at the top of the form.
- `ErrorMessage`, `Hint`, `Label` — lower-level pieces.
- `Form` — top-level form wrapper.

---

Lily™ and Lily Design System™ are trademarks.
