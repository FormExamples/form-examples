# PaginationLink

One pagination link in the trail.

## Canonical documentation

See [components/pagination-link/index.md](../../../components/pagination-link/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Name each numbered link with its page number and set `aria-current="page"` on the current page.

```svelte
<script lang="ts">
  import PaginationLink from "./PaginationLink.svelte";
</script>

<nav aria-label="Search results pages">
  <PaginationLink
    href="?page=1"
    label="Page 1">1</PaginationLink
  >
  <PaginationLink
    href="?page=2"
    label="Page 2"
    aria-current="page">2</PaginationLink
  >
</nav>
```

## Files

- `PaginationLink.svelte` — Svelte 5 implementation using runes
- `PaginationLink.test.ts` — vitest + @testing-library/svelte tests
- `PaginationLink.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
