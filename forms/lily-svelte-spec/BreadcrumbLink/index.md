# BreadcrumbLink

One breadcrumb link in the trail.

## Canonical documentation

See [components/breadcrumb-link/index.md](../../../components/breadcrumb-link/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Link to the parent page. Use `current` to style the final list item and put `aria-current="page"` on its title.

```svelte
<script lang="ts">
  import BreadcrumbLink from "./BreadcrumbLink.svelte";
  import BreadcrumbNav from "../BreadcrumbNav/BreadcrumbNav.svelte";
  import BreadcrumbList from "../BreadcrumbList/BreadcrumbList.svelte";
  import BreadcrumbListItem from "../BreadcrumbListItem/BreadcrumbListItem.svelte";
</script>

<BreadcrumbNav label="Breadcrumb">
  <BreadcrumbList>
    <BreadcrumbListItem><BreadcrumbLink href="/library">Library</BreadcrumbLink></BreadcrumbListItem
    >
    <BreadcrumbListItem current><span aria-current="page">Loans</span></BreadcrumbListItem>
  </BreadcrumbList>
</BreadcrumbNav>
```

## Files

- `BreadcrumbLink.svelte` — Svelte 5 implementation using runes
- `BreadcrumbLink.test.ts` — vitest + @testing-library/svelte tests
- `BreadcrumbLink.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
