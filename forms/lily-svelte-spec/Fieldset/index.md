# Fieldset

A headless wrapper around the native `<fieldset>` and `<legend>` elements that groups related form controls.

## What it is

`Fieldset` renders `<fieldset><legend>{legend}</legend>…</fieldset>`. It relies on the platform's built-in group semantics — screen readers announce the legend when focus enters any descendant control, and setting `disabled` on the fieldset disables every descendant form control at once.

## What it does

- Renders `<fieldset class="fieldset" disabled={disabled}>`.
- Renders `<legend>{legend}</legend>` as the first child.
- Renders children after the legend.
- Forwards `restProps` onto the `<fieldset>`.

## When to use it

- Grouping related inputs such as contact info, address, date parts, or payment details.
- Associating a radio group label with the group of radio buttons.
- Conditional editability: toggling `disabled` on the whole group.

## When not to use it

- For individual label/input pairs. Use `Field` instead.
- For a radio group specifically. Use `RadioGroup` which already applies the correct ARIA semantics.
- For purely presentational grouping. Use a `<div>`.

## How to use it

Wrap related controls with a `legend` describing the group.

```svelte
<script lang="ts">
  import Fieldset from "./Fieldset.svelte";
</script>

<Fieldset legend="Contact info">
  <label>Email <input type="email" /></label>
  <label>Phone <input type="tel" /></label>
</Fieldset>
```

## Props

| Prop       | Type      | Default  | Description                                     |
| ---------- | --------- | -------- | ----------------------------------------------- |
| `class`    | `string`  | `""`     | CSS class appended to the base class.           |
| `legend`   | `string`  | required | Text for the `<legend>` element.                |
| `disabled` | `boolean` | `false`  | Disables all descendant form controls.          |
| `children` | `Snippet` | required | Grouped form controls.                          |
| `...rest`  | `unknown` | —        | Additional HTML attributes on the `<fieldset>`. |

## Usage

Use `legend` for the visible group name. Disabling the fieldset disables the enclosed inputs and excludes their values from form submission.

```svelte
<script lang="ts">
  import Fieldset from "./Fieldset.svelte";
  import TextInput from "../TextInput/TextInput.svelte";
  let sameAddress = $state(true);
</script>

<label
  ><input
    type="checkbox"
    bind:checked={sameAddress}
  />Use billing address</label
>
<Fieldset
  legend="Shipping address"
  disabled={sameAddress}
>
  <label
    >Street <TextInput
      name="street"
      autocomplete="shipping address-line1"
    /></label
  >
  <label
    >Town or city <TextInput
      name="city"
      autocomplete="shipping address-level2"
    /></label
  >
</Fieldset>
```

### 1. Contact info group

```svelte
<script lang="ts">
  import Fieldset from "./Fieldset.svelte";
  import Field from "../Field/Field.svelte";
  import EmailInput from "../EmailInput/EmailInput.svelte";
  import TelInput from "../TelInput/TelInput.svelte";
</script>

<Fieldset legend="Contact details"
  ><Field label="Email"
    >{#snippet children({ id })}<EmailInput
        {id}
        name="email"
        autocomplete="email"
      />{/snippet}</Field
  ><Field label="Phone"
    >{#snippet children({ id })}<TelInput
        {id}
        name="phone"
        autocomplete="tel"
      />{/snippet}</Field
  ></Fieldset
>
```

### 2. Conditionally disabled group

```svelte
<script lang="ts">
  import Fieldset from "./Fieldset.svelte";
  import Field from "../Field/Field.svelte";
  import TextInput from "../TextInput/TextInput.svelte";
  let usesBillingAddress = $state(false);
</script>

<label
  ><input
    type="checkbox"
    bind:checked={usesBillingAddress}
  />Use billing address</label
><Fieldset
  legend="Shipping address"
  disabled={usesBillingAddress}
>
  <Field label="Street">{#snippet children({ id })}<TextInput {id} />{/snippet}</Field>
  <Field label="City">{#snippet children({ id })}<TextInput {id} />{/snippet}</Field>
</Fieldset>
```

### 3. Billing period

```svelte
<script lang="ts">
  import Fieldset from "./Fieldset.svelte";
  import MonthInput from "../MonthInput/MonthInput.svelte";
</script>

<Fieldset legend="Billing period"
  ><label>First month <MonthInput name="start" /></label><label
    >Last month <MonthInput name="end" /></label
  ></Fieldset
>
```

### 4. Radio-like group (when not using RadioGroup)

```svelte
<script lang="ts">
  import Fieldset from "./Fieldset.svelte";
</script>

<Fieldset legend="Preferred contact">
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
</Fieldset>
```

### 5. Localised legend

```svelte
<script lang="ts">
  import Fieldset from "./Fieldset.svelte";
</script>

<Fieldset legend="Información de contacto">
  <label>Correo <input type="email" /></label>
</Fieldset>
```

## Accessibility

- Native `<fieldset>` / `<legend>` expose group semantics automatically.
- Setting `disabled` on the fieldset natively disables all descendants.
- No custom ARIA is needed.

## Related components

- `Field` — label + single input wrapper.
- `RadioGroup`, `CheckboxGroup` — semantic grouping for related controls.
- `Form`, `ErrorSummary` — form-level composition.

---

Lily™ and Lily Design System™ are trademarks.
