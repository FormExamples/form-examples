# Autosuggest

A text input that proposes matching options as users type.

Give each suggestion a unique, stable `value`. If results arrive in a different order, the highlight follows that value. Removing the highlighted suggestion clears the highlight. Press Escape while waiting for results to keep the list closed when they arrive.

## Canonical documentation

See [components/autosuggest/index.md](../../../components/autosuggest/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

```svelte
<script lang="ts">
  import Autosuggest from "./Autosuggest.svelte";

  const fruit = ["Apple", "Apricot", "Avocado", "Banana"];
  let value = $state("");
  let suggestions = $state<{ value: string; label: string }[]>([]);

  function search(query: string) {
    const q = query.toLowerCase();
    suggestions = q
      ? fruit.filter((f) => f.toLowerCase().includes(q)).map((f) => ({ value: f, label: f }))
      : [];
  }
</script>

<Autosuggest
  label="Fruit"
  bind:value
  {suggestions}
  onInput={search}
  onSelect={(chosen) => console.log(chosen)}
/>
```

Give the field and list a shared name with `label` or `labelledBy`. Use `inputId` with a visible `<label for>`. If all three are absent, `aria-label` or `aria-labelledby` names the input and list. Descriptions and validation attributes reach the input.

`onInput` receives the typed query. Choosing an option updates `bind:value` and calls `onSelect` with the option value. Use `name` to submit the text. Resetting the form restores the initial text and closes suggestions. Cancelling the reset preserves the edit. A new edit immediately after reset takes precedence, even when the text matches the initial value.

Arrow keys open the list and wrap through results. Home and End jump to the first and last options while the list is open. Enter chooses the highlighted result and Escape closes the list.

## Files

- `Autosuggest.svelte` — Svelte 5 implementation using runes
- `Autosuggest.test.ts` — vitest + @testing-library/svelte tests
- `Autosuggest.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
