# TableFoot

A table interactive grid tfoot <tfoot>.

## Canonical documentation

See [components/table-foot/index.md](../../../components/table-foot/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Use the footer for a summary that spans the columns in the body.

```svelte
<script lang="ts">
  import Table from "../Table/Table.svelte";
  import TableBody from "../TableBody/TableBody.svelte";
  import TableRow from "../TableRow/TableRow.svelte";
  import TableTD from "../TableTD/TableTD.svelte";
  import TableHead from "../TableHead/TableHead.svelte";
  import TableFoot from "./TableFoot.svelte";
</script>

<Table label="Reservation fees"
  ><TableHead><TableRow><th scope="col">Item</th><th scope="col">Cost</th></TableRow></TableHead
  ><TableBody><TableRow><TableTD>Printing</TableTD><TableTD>£3</TableTD></TableRow></TableBody
  ><TableFoot><TableRow><td colspan="2">Total £3</td></TableRow></TableFoot></Table
>
```

## Files

- `TableFoot.svelte` — Svelte 5 implementation using runes
- `TableFoot.test.ts` — vitest + @testing-library/svelte tests
- `TableFoot.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
