# InputWithMask

An input that displays a format mask placeholder for the user to fill in. This headless Svelte component renders a `<div>` wrapper containing a decorative mask span and an `<input type="text">`.

## What it is

A headless Svelte 5 component inspired by the U.S. Web Design System (USWDS) Input mask pattern. Category: form controls.

## What it does

- Renders a `<div>` with the base class `input-with-mask` plus consumer `class`, and a `data-mask` attribute carrying the mask string.
- Renders `<span class="input-with-mask-display" aria-hidden="true">{mask}</span>` so the mask is visually present but not announced.
- Renders `<input class="input-with-mask-control" type="text">` with an accessible name.
- Forwards `value`, `placeholder`, `disabled`, and `oninput` to the input.
- Spreads `...restProps` onto the wrapper `<div>`.

## When to use it

- Phone, date, ZIP, SSN, or other format-specific inputs where a visible mask helps users fill in the value.

## When not to use it

- For free-form text, use `TextInput`.
- For dates, prefer `DateInput` or `DateField`.

## Props

When `label`, `inputId` and `labelledBy` are absent, `aria-label` or `aria-labelledby` names the control.

- `class` — string, default `""`. CSS class appended to `input-with-mask`.
- `label` — accessible name when a visible label is absent.
- `mask` — string, **required**. Format mask placeholder string.
- `inputId` — ID of the inner input for a visible `<label for>`.
- `labelledBy` — ID of an element that names the inner input via `aria-labelledby`.
- `value` — bindable string, default `""`. A form reset restores the initial text.
- `placeholder` — string, optional. HTML placeholder.
- `disabled` — boolean, default `false`.
- `oninput` — `(event: Event) => void`, optional.
- `aria-describedby`, `aria-invalid` and `aria-errormessage` apply to the control. Other HTML attributes go to the wrapper.

## Usage

```svelte
<script lang="ts">
  import InputWithMask from "./InputWithMask.svelte";

  let phone = $state("");
</script>

<InputWithMask
  label="Phone number, ten digits"
  mask="(___) ___-____"
  bind:value={phone}
/>
```

## Accessibility

- The decorative mask is hidden from assistive technology. Include the expected format in the label or visible instructions. The mask leaves the entered string intact, including leading zeros.
- Consumers may layer the mask visually behind the input via CSS using `data-mask` or `.input-with-mask-display`.

## Related components

- `TextInput` — plain text input.
- `DateField` — structured date entry.

## References

- USWDS Input mask: https://designsystem.digital.gov/components/input-mask/

---

Lily™ and Lily Design System™ are trademarks.
