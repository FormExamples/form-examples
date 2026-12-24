# SectionNav

A navigation container for section navigation links.

## Canonical documentation

See [components/section-nav/index.md](../../../components/section-nav/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Give the navigation landmark a short name that distinguishes it from other navigation on the page. Group related links in a list.

```svelte
<script lang="ts">
  import SectionNav from "./SectionNav.svelte";
  import SectionList from "../SectionList/SectionList.svelte";
  import SectionListItem from "../SectionListItem/SectionListItem.svelte";
  import SectionLink from "../SectionLink/SectionLink.svelte";
</script>

<SectionNav label="Your account">
  <SectionList>
    <SectionListItem><SectionLink href="/account/loans">Loans</SectionLink></SectionListItem>
    <SectionListItem><SectionLink href="/account/holds">Holds</SectionLink></SectionListItem>
  </SectionList>
</SectionNav>
```

## Files

- `SectionNav.svelte` — Svelte 5 implementation using runes
- `SectionNav.test.ts` — vitest + @testing-library/svelte tests
- `SectionNav.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
