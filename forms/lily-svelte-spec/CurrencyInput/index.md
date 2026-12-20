# CurrencyInput

A text input that reads amounts using the chosen locale and exposes a numeric value. The caller supplies the currency code and any visible symbol.

## Canonical documentation

See [components/currency-input/index.md](../../../components/currency-input/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

```svelte
<script lang="ts">
  import CurrencyInput from "./CurrencyInput.svelte";
  let amount = $state<number | undefined>(12.5);
</script>

<form>
  <label
    >Amount in euros
    <CurrencyInput
      name="amount"
      currencyCode="EUR"
      locale="fr-FR"
      min={0}
      minError="Enter zero or more."
      bind:value={amount}
    />
  </label>
  <button type="reset">Reset</button>
</form>
```

Typing `12,50` keeps the trailing zero on screen and binds the number `12.5`. The native form submits the displayed text. An `oninput` handler runs after parsing. Without a locale, the control uses JavaScript number syntax.

## Validation and reset

- Clearing the input sets the binding to `undefined`. Zero remains a valid amount.
- Unreadable text stays visible. The binding becomes `undefined` and `data-amount-invalid` reports `not-a-number` or `decimals`.
- Changing `currencyCode` checks the draft against the new currency’s decimal places. It performs no exchange-rate conversion.
- Values outside the limits stay visible. `data-amount-out-of-range` identifies the failed limit. Provide `minError` and `maxError` to set custom validity messages.
- Resetting the owning form restores the initial amount in the current locale and rechecks the text. Cancelling the reset preserves the draft.

## Files

- `CurrencyInput.svelte` — Svelte 5 implementation using runes
- `CurrencyInput.test.ts` — vitest + @testing-library/svelte tests
- `CurrencyInput.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
