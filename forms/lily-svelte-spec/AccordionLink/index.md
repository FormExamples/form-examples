# AccordionLink

An accordion link.

## Canonical documentation

See [components/accordion-link/index.md](../../../components/accordion-link/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Place the link after the summary so readers can open the section and follow the link separately. Use the link text to describe its destination.

```svelte
<script lang="ts">
  import AccordionLink from "./AccordionLink.svelte";
  import AccordionNav from "../AccordionNav/AccordionNav.svelte";
  import AccordionList from "../AccordionList/AccordionList.svelte";
  import AccordionListItem from "../AccordionListItem/AccordionListItem.svelte";
</script>

<AccordionNav label="Library services">
  <AccordionList>
    <AccordionListItem open>
      <summary>Borrowing</summary>
      <AccordionLink href="/loans">Manage loans</AccordionLink>
    </AccordionListItem>
  </AccordionList>
</AccordionNav>
```

## Files

- `AccordionLink.svelte` — Svelte 5 implementation using runes
- `AccordionLink.test.ts` — vitest + @testing-library/svelte tests
- `AccordionLink.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
