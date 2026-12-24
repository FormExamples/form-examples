# TableRow

A table interactive grid row <tr>.

## Canonical documentation

See [components/table-row/index.md](../../../components/table-row/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Group related cells in a row inside the table body.

```svelte
<script lang="ts">
  import Table from "../Table/Table.svelte";
  import TableBody from "../TableBody/TableBody.svelte";
  import TableRow from "./TableRow.svelte";
  import TableTD from "../TableTD/TableTD.svelte";
</script>

<Table label="Reservation fees"
  ><TableBody><TableRow><TableTD>Printing</TableTD><TableTD>£3</TableTD></TableRow></TableBody
  ></Table
>
```

## Files

- `TableRow.svelte` — Svelte 5 implementation using runes
- `TableRow.test.ts` — vitest + @testing-library/svelte tests
- `TableRow.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
