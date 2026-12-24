# MultiSelect

Pick several options from a native multiple-choice select.

## Canonical documentation

See [components/multi-select/index.md](../../../components/multi-select/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

Bind an array of strings. The native select keeps `multiple` even when a shared set of attributes includes `multiple={false}`. Use `Select` for a single choice.

A form reset restores the initial selection and updates `bind:value`. Supply `defaultValue` for a different reset value. Cancelling the reset preserves the current selection.

```svelte
<script lang="ts">
  import MultiSelect from "./MultiSelect.svelte";
  let colours = $state(["blue", "gold"]);
</script>

<form>
  <MultiSelect
    label="Palette"
    name="colour"
    bind:value={colours}
  >
    <option value="blue">Blue</option>
    <option value="green">Green</option>
    <option value="gold">Gold</option>
  </MultiSelect>
  <button type="reset">Reset</button>
</form>
```

## Files

- `MultiSelect.svelte` — Svelte 5 implementation using runes
- `MultiSelect.test.ts` — vitest + @testing-library/svelte tests
- `MultiSelect.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
