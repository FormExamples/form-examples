# TableBody

A table interactive grid tbody <tbody>.

## Canonical documentation

See [components/table-body/index.md](../../../components/table-body/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Place the rows of data inside the table body.

```svelte
<script lang="ts">
  import Table from "../Table/Table.svelte";
  import TableBody from "./TableBody.svelte";
  import TableRow from "../TableRow/TableRow.svelte";
  import TableTD from "../TableTD/TableTD.svelte";
</script>

<Table label="Reservation fees"
  ><TableBody><TableRow><TableTD>Printing</TableTD><TableTD>£3</TableTD></TableRow></TableBody
  ></Table
>
```

## Files

- `TableBody.svelte` — Svelte 5 implementation using runes
- `TableBody.test.ts` — vitest + @testing-library/svelte tests
- `TableBody.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
