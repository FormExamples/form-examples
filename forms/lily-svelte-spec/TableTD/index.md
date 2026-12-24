# TableTD

A data cell in a native HTML table. Place it inside a row.

## Props

- `colSpan` sets the number of columns to span.
- `rowSpan` sets the number of rows to span. Zero extends to the end of the row group.
- `children` provides the cell content. Native cell attributes pass through.

## Usage

Use `rowSpan={0}` for a value that applies through the end of the current row group. Put row headings in `TableTH`.

```svelte
<script lang="ts">
  import TableTD from "./TableTD.svelte";
  import Table from "../Table/Table.svelte";
  import TableTH from "../TableTH/TableTH.svelte";
</script>

<Table>
  <caption>Delivery dates</caption>
  <thead>
    <tr>
      <TableTH>Order</TableTH>
      <TableTH>Delivery</TableTH>
    </tr>
  </thead>
  <tbody>
    <tr>
      <TableTH scope="row">A12</TableTH>
      <TableTD rowSpan={0}>Monday</TableTD>
    </tr>
    <tr>
      <TableTH scope="row">B37</TableTH>
    </tr>
  </tbody>
</Table>
```

---

Lily™ and Lily Design System™ are trademarks.
