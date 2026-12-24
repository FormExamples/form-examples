# SectionLink

One section link in the navigation.

## Canonical documentation

See [components/section-link/index.md](../../../components/section-link/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

The link text names the destination. To add context, pass a `label` that includes the visible text. A nonblank `aria-label` takes precedence. Blank values preserve the supplied label.

```svelte
<script lang="ts">
  import SectionLink from "./SectionLink.svelte";
</script>

<SectionLink
  href="#fees"
  label="Fees for library services">Fees</SectionLink
>
<h2 id="fees">Fees for library services</h2>
```

## Files

- `SectionLink.svelte` — Svelte 5 implementation using runes
- `SectionLink.test.ts` — vitest + @testing-library/svelte tests
- `SectionLink.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
