# ContentsLink

One table of contents link.

## Canonical documentation

See [components/contents-link/index.md](../../../components/contents-link/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Pass the number remaining as `count` and the translated progress text as `countLabel`. The visible text also names the link. Setting `count` to zero adds `data-complete`.

```svelte
<script lang="ts">
  import ContentsLink from "./ContentsLink.svelte";
  import ContentsList from "../ContentsList/ContentsList.svelte";
  import ContentsListItem from "../ContentsListItem/ContentsListItem.svelte";
  let remaining = $state(1);
</script>

<ContentsList>
  <ContentsListItem>
    <ContentsLink
      href="/application/details"
      count={remaining}
      countLabel={remaining ? "1 to do" : "Complete"}>Personal details</ContentsLink
    >
  </ContentsListItem>
</ContentsList>
<label
  ><input
    type="checkbox"
    checked={remaining === 0}
    onchange={(event) => (remaining = event.currentTarget.checked ? 0 : 1)}
  /> Details confirmed</label
>
```

## Files

- `ContentsLink.svelte` — Svelte 5 implementation using runes
- `ContentsLink.test.ts` — vitest + @testing-library/svelte tests
- `ContentsLink.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.

## Count

`countLabel` (with an optional `count`) shows a visible, localised count inside the link, after the text, so the link's
accessible name includes it; `count` sets `data-count` (and `data-complete` at 0). The count is text, never colour alone
(WCAG 1.4.1), and an `aria-label` replaces the whole name, so include the count in it if you set one.
See the canonical `components/contents-link/index.md`.
