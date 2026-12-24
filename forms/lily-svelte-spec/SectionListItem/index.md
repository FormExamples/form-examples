# SectionListItem

One section navigation item.

## Canonical documentation

See [components/section-list-item/index.md](../../../components/section-list-item/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Set `current` on the item for styling. Mark its link with `aria-current="page"` so readers can identify the current page.

```svelte
<script lang="ts">
  import SectionListItem from "./SectionListItem.svelte";
  import SectionList from "../SectionList/SectionList.svelte";
  import SectionLink from "../SectionLink/SectionLink.svelte";
</script>

<SectionList>
  <SectionListItem current
    ><SectionLink
      href="/loans"
      aria-current="page">Loans</SectionLink
    ></SectionListItem
  >
  <SectionListItem><SectionLink href="/returns">Returns</SectionLink></SectionListItem>
</SectionList>
```

## Files

- `SectionListItem.svelte` — Svelte 5 implementation using runes
- `SectionListItem.test.ts` — vitest + @testing-library/svelte tests
- `SectionListItem.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
