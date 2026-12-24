# MultiSelectWithExtras

A multiple-choice select with content before and after it.

## Canonical documentation

See [components/multi-select-with-extras/index.md](../../../components/multi-select-with-extras/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

Give the select a visible label with `inputId` and a matching `<label for>`, or use `labelledBy` to reference existing text. You can also supply `label`. When all three are absent, the select uses the wrapper's `aria-label` or `aria-labelledby`.

Pass `aria-describedby` to associate instructions with the select. Use `aria-invalid` and `aria-errormessage` to identify a validation error.

Use `name` to include each selected value in form data. Set `form` to the ID of an external form when the select sits outside it.

A form reset restores the initial selection and updates `bind:value`. Cancelling the reset keeps the user's choices.

```svelte
<script lang="ts">
  import MultiSelectWithExtras from "./MultiSelectWithExtras.svelte";
  let days = $state(["Mon", "Wed"]);
</script>

<form>
  <MultiSelectWithExtras
    label="Working days"
    bind:value={days}
  >
    <option value="Mon">Monday</option>
    <option value="Tue">Tuesday</option>
    <option value="Wed">Wednesday</option>
    {#snippet after()}<p role="status">{days.join(", ")}</p>{/snippet}
  </MultiSelectWithExtras>
  <button type="reset">Reset</button>
</form>
```

## Files

- `MultiSelectWithExtras.svelte` — Svelte 5 implementation using runes
- `MultiSelectWithExtras.test.ts` — vitest + @testing-library/svelte tests
- `MultiSelectWithExtras.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
