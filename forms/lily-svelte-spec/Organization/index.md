# Organization

An organization component that contains other organization-related information.

## Canonical documentation

See [components/organization/index.md](../../../components/organization/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Use the organisation’s name for the article and its visible heading. Choose the heading level to fit the surrounding page.

```svelte
<script lang="ts">
  import Organization from "./Organization.svelte";
</script>

<Organization label="River Valley Archives"
  ><h2>River Valley Archives</h2>
  <p>Open to researchers on weekdays.</p></Organization
>
```

## Files

- `Organization.svelte` — Svelte 5 implementation using runes
- `Organization.test.ts` — vitest + @testing-library/svelte tests
- `Organization.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
