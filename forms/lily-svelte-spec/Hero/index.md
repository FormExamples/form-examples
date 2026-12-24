# Hero

A large box or image with a title and description.

## Canonical documentation

See [components/hero/index.md](../../../components/hero/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

```svelte
<script lang="ts">
  import Hero from "./Hero.svelte";
</script>

<Hero label="Library membership"
  ><h1>Join the library</h1>
  <a href="/membership">Apply for a library card</a></Hero
>
```

## Files

- `Hero.svelte` — Svelte 5 implementation using runes
- `Hero.test.ts` — vitest + @testing-library/svelte tests
- `Hero.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
