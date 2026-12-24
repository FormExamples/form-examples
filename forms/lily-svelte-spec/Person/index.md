# Person

A person component that contains other person-related information.

## Canonical documentation

See [components/person/index.md](../../../components/person/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Use the person’s name for the article and its visible heading. Choose the heading level to fit the surrounding page.

```svelte
<script lang="ts">
  import Person from "./Person.svelte";
</script>

<Person label="Jo Reed"
  ><h2>Jo Reed</h2>
  <p>Coordinates the volunteer programme.</p></Person
>
```

## Files

- `Person.svelte` — Svelte 5 implementation using runes
- `Person.test.ts` — vitest + @testing-library/svelte tests
- `Person.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
