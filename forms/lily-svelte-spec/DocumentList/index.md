# DocumentList

A list displaying documents with titles and metadata.

## Canonical documentation

See [components/document-list/index.md](../../../components/document-list/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Give the list a name and include the file format in each link. Each document gets its own list item.

```svelte
<script lang="ts">
  import DocumentList from "./DocumentList.svelte";
  import DocumentListItem from "../DocumentListItem/DocumentListItem.svelte";
</script>

<DocumentList label="Meeting documents"
  ><DocumentListItem><a href="/agenda.pdf">Agenda (PDF)</a></DocumentListItem><DocumentListItem
    ><a href="/minutes.pdf">Minutes (PDF)</a></DocumentListItem
  ></DocumentList
>
```

## Files

- `DocumentList.svelte` — Svelte 5 implementation using runes
- `DocumentList.test.ts` — vitest + @testing-library/svelte tests
- `DocumentList.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
