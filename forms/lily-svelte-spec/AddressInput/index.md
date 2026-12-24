# AddressInput

A group of address fields chosen by the application.

## Canonical documentation

See [components/address-input/index.md](../../../components/address-input/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Choose the fields and their order for the destination country. Give the group a name and each field a visible label and a matching autocomplete token.

```svelte
<script lang="ts">
  import AddressInput from "./AddressInput.svelte";
  import TextInput from "../TextInput/TextInput.svelte";
</script>

<AddressInput label="Delivery address">
  <label
    >Street address <TextInput
      name="street"
      autocomplete="shipping address-line1"
    /></label
  >
  <label
    >Town or city <TextInput
      name="town"
      autocomplete="shipping address-level2"
    /></label
  >
  <label
    >Postal code <TextInput
      name="postcode"
      autocomplete="shipping postal-code"
    /></label
  >
</AddressInput>
```

## Files

- `AddressInput.svelte` — Svelte 5 implementation using runes
- `AddressInput.test.ts` — vitest + @testing-library/svelte tests
- `AddressInput.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
