# SectionList

A list of section navigation items.

## Canonical documentation

See [components/section-list/index.md](../../../components/section-list/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Use one list item per section. Set `label` when the list needs its own accessible name. Omit it when the surrounding navigation already supplies the same name.

```svelte
<script lang="ts">
  import SectionList from "./SectionList.svelte";
  import SectionListItem from "../SectionListItem/SectionListItem.svelte";
  import SectionLink from "../SectionLink/SectionLink.svelte";
</script>

<SectionList label="Library services">
  <SectionListItem><SectionLink href="/accounts">Accounts</SectionLink></SectionListItem>
  <SectionListItem><SectionLink href="/loans">Loans</SectionLink></SectionListItem>
</SectionList>
```

## Files

- `SectionList.svelte` — Svelte 5 implementation using runes
- `SectionList.test.ts` — vitest + @testing-library/svelte tests
- `SectionList.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
