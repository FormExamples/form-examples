# Diff

A side-by-side comparison of two items.

## Canonical documentation

See [components/diff/index.md](../../../components/diff/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

```svelte
<script lang="ts">
  import Diff from "./Diff.svelte";
</script>

<Diff label="Delivery date change"
  ><p>Delivery moved from <del>Monday</del> to <ins>Tuesday</ins>.</p></Diff
>
```

## Files

- `Diff.svelte` — Svelte 5 implementation using runes
- `Diff.test.ts` — vitest + @testing-library/svelte tests
- `Diff.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
