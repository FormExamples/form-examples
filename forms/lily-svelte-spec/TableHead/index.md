# TableHead

A table interactive grid thead <thead>.

## Canonical documentation

See [components/table-head/index.md](../../../components/table-head/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Put the column headings in the table head and set their scope to `col`.

```svelte
<script lang="ts">
  import Table from "../Table/Table.svelte";
  import TableBody from "../TableBody/TableBody.svelte";
  import TableRow from "../TableRow/TableRow.svelte";
  import TableTD from "../TableTD/TableTD.svelte";
  import TableHead from "./TableHead.svelte";
</script>

<Table label="Reservation fees"
  ><TableHead><TableRow><th scope="col">Item</th><th scope="col">Cost</th></TableRow></TableHead
  ><TableBody><TableRow><TableTD>Printing</TableTD><TableTD>£3</TableTD></TableRow></TableBody
  ></Table
>
```

## Files

- `TableHead.svelte` — Svelte 5 implementation using runes
- `TableHead.test.ts` — vitest + @testing-library/svelte tests
- `TableHead.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
