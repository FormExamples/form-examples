# WheelPicker

A single-select listbox, vertical by default, where the selection follows the cursor, for choosing one of a short list by scrolling, typing or clicking.

For a picker outside its form, pass the form’s ID in `form`. Reset restores the initial value and clears the type-ahead prefix. Changing `form` transfers reset handling to the new owner. A choice made immediately after a reset takes precedence.

Typing starts a search from the current selection. Leaving the list, navigating with an arrow or choosing an option by clicking clears the typed prefix. Keys sent during text composition leave the selection unchanged.

## Canonical documentation

See [components/wheel-picker/index.md](../../../components/wheel-picker/index.md) for the full component documentation, including ARIA, keyboard interactions, props and usage guidance.

## Svelte usage

```svelte
<script lang="ts">
  import WheelPicker from "./WheelPicker.svelte";
  let month = $state("2");
  const months = [
    { value: "1", label: "January" },
    { value: "2", label: "February" },
  ];
</script>

<WheelPicker
  label="Month"
  options={months}
  bind:value={month}
/>
```

## Files

- `WheelPicker.svelte` — Svelte 5 implementation using runes
- `wheel-picker.ts` — the keyboard model, a copy of `shared/wheel-picker.ts` kept current by `bin/sync-shared-modules`
- `WheelPicker.test.ts` — vitest + @testing-library/svelte tests
- `WheelPicker.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
