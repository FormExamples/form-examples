# Place

A place component that contains other place-related information.

## Canonical documentation

See [components/place/index.md](../../../components/place/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Use the place’s name for the article and its visible heading. Choose the heading level to fit the surrounding page.

```svelte
<script lang="ts">
  import Place from "./Place.svelte";
</script>

<Place label="Riverside Library"
  ><h2>Riverside Library</h2>
  <p>Step-free entrance on Station Road.</p></Place
>
```

## Files

- `Place.svelte` — Svelte 5 implementation using runes
- `Place.test.ts` — vitest + @testing-library/svelte tests
- `Place.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
