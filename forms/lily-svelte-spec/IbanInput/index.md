# IbanInput

A headless input for an International Bank Account Number (IBAN). Format: Up to 34 letters and digits: a two-letter country code, two check digits, then the national account number.

The input stays a text field when attributes are forwarded, preserving letters and leading zeroes. A blank `aria-label` leaves the supplied label or visible name available.

## What it is

A Svelte 5 component that renders a native `<input type="text">` pre-configured with `autocomplete="off"` as a hint to the browser.

## What it does

- Renders `<input class="iban-input ..." type="text">`.
- Sets `aria-label={label}` for screen reader name.
- Sets `autocomplete="off"` to request that the browser skip autofill.
- Binds the `value` prop with `bind:value` via `$bindable`.
- Reflects `required` and `disabled` states on the input.

## When to use it

- Forms collecting an IBAN.
- Use a visible label or supply a translated `label`. The component accepts free text and leaves validation to the form.

## When not to use it

- For read-only display, use `IbanView`.
- For ordinary text entry, use `TextInput`.

## Svelte usage

A form reset clears the input and its binding by default. Cancelling the reset preserves edits.

```svelte
<script lang="ts">
  import IbanInput from "./IbanInput.svelte";
  let iban = $state("");
</script>

<form>
  <label
    >IBAN<IbanInput
      name="iban"
      bind:value={iban}
      required
    /></label
  >
  <button type="reset">Reset</button>
</form>
```

## Headless

This component ships zero CSS. The consumer provides all styling targeting `.iban-input`.

## References

- https://en.wikipedia.org/wiki/International_Bank_Account_Number

---

Lily™ and Lily Design System™ are trademarks.
