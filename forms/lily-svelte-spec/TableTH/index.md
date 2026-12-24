# TableTH

A header cell for a column, row or group in a native HTML table. Place it inside a row.

## Props

- `scope` identifies the headers this cell provides. It defaults to `"col"`. Use `"row"` for a row heading.
- `colSpan` sets the number of columns to span.
- `rowSpan` sets the number of rows to span. Zero extends to the end of the row group.
- `children` provides the cell content. Native cell attributes pass through.

## Usage

Set `rowSpan={0}` to span the remaining rows in the group. A column group header uses `scope="colgroup"` and a positive `colSpan`.

```svelte
<script lang="ts">
  import TableTH from "./TableTH.svelte";
  import Table from "../Table/Table.svelte";
</script>

<Table label="Sales">
  <colgroup span={1}></colgroup>
  <colgroup span={2}></colgroup>
  <thead>
    <tr>
      <TableTH rowSpan={0}>Region</TableTH>
      <TableTH
        scope="colgroup"
        colSpan={2}>Quarter</TableTH
      >
    </tr>
    <tr>
      <TableTH>January</TableTH>
      <TableTH>February</TableTH>
    </tr>
  </thead>
</Table>
```

---

Lily™ and Lily Design System™ are trademarks.
