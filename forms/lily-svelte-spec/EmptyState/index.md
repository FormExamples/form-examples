# EmptyState

A container for the nothing-here-yet state of a list, table or search.

## Canonical documentation

See [components/empty-state/index.md](../../../components/empty-state/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Give the group a name if it helps identify which results are empty. Add an action that lets the reader change the search.

```svelte
<script lang="ts">
  import EmptyState from "./EmptyState.svelte";
  let filtered = $state(true);
</script>

{#if filtered}<EmptyState label="Search results"
    ><p>No items match these filters.</p>
    <button
      type="button"
      onclick={() => (filtered = false)}>Clear filters</button
    ></EmptyState
  >{:else}<p>All items</p>{/if}
```

## Files

- `EmptyState.svelte` — Svelte 5 implementation using runes
- `EmptyState.test.ts` — vitest + @testing-library/svelte tests
- `EmptyState.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
