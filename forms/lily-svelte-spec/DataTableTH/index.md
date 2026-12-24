# DataTableTH

A column header cell within a `DataTable`. Renders a `<th scope="col">` element, intended to live inside a `DataTableRow` within `DataTableHead`.

## What it is

DataTableTH outputs `<th class="data-table-th ..." scope="col">`, with optional `colspan` and `rowspan` attributes for header grouping.

## What it does

- Renders `<th>` with `scope="col"` by default.
- Set `rowspan={0}` to span the remaining rows in the group. Use a positive `colspan` for a header over multiple columns.
- Accepts an alternative `scope` (e.g. `"colgroup"`).
- Renders header text via `children`.
- Spreads `restProps` onto the `<th>`.

## When to use it

- For column header cells in the header row of a data table.
- For grouped header cells via `colspan` / `rowspan`.

## When not to use it

- For per-cell data — use `DataTableTD`.
- For column-wide styling hooks via `<colgroup>` / `<col>` — write those directly inside `DataTable`.

## How to use it

Place inside a `DataTableRow` within `DataTableHead`.

## Props

| Prop           | Type                                         | Default     | Description                                   |
| -------------- | -------------------------------------------- | ----------- | --------------------------------------------- |
| `class`        | `string`                                     | `""`        | CSS class name appended to the base class.    |
| `colspan`      | `number`                                     | `undefined` | Number of columns this header cell spans.     |
| `rowspan`      | `number`                                     | `undefined` | Number of rows this header cell spans.        |
| `scope`        | `"col" \| "row" \| "colgroup" \| "rowgroup"` | `"col"`     | Header scope for assistive tech.              |
| `children`     | `Snippet`                                    | `undefined` | Header cell content.                          |
| `...restProps` | `unknown`                                    | —           | Additional attributes spread onto the `<th>`. |

## Usage

```svelte
<script lang="ts">
  import DataTable from "../DataTable/DataTable.svelte";
  import DataTableHead from "../DataTableHead/DataTableHead.svelte";
  import DataTableBody from "../DataTableBody/DataTableBody.svelte";
  import DataTableRow from "../DataTableRow/DataTableRow.svelte";
  import DataTableTH from "./DataTableTH.svelte";
  import DataTableTD from "../DataTableTD/DataTableTD.svelte";
</script>

<DataTable label="Users">
  <DataTableHead>
    <DataTableRow>
      <DataTableTH>Name</DataTableTH>
      <DataTableTH>Email</DataTableTH>
      <DataTableTH>Role</DataTableTH>
    </DataTableRow>
  </DataTableHead>
  <DataTableBody>
    <DataTableRow>
      <DataTableTD>Alice</DataTableTD>
      <DataTableTD>alice@example.com</DataTableTD>
      <DataTableTD>Admin</DataTableTD>
    </DataTableRow>
  </DataTableBody>
</DataTable>
```

```svelte
<script lang="ts">
  import DataTable from "../DataTable/DataTable.svelte";
  import DataTableHead from "../DataTableHead/DataTableHead.svelte";
  import DataTableRow from "../DataTableRow/DataTableRow.svelte";
  import DataTableTH from "./DataTableTH.svelte";
</script>

<!-- Grouped header spanning multiple columns -->
<DataTable label="Sales">
  <DataTableHead>
    <DataTableRow>
      <DataTableTH rowspan={2}>Region</DataTableTH>
      <DataTableTH
        colspan={2}
        scope="colgroup">2025</DataTableTH
      >
    </DataTableRow>
    <DataTableRow>
      <DataTableTH>Q1</DataTableTH>
      <DataTableTH>Q2</DataTableTH>
    </DataTableRow>
  </DataTableHead>
</DataTable>
```

## Accessibility

- `<th scope="col">` associates the header with its column for screen readers.
- Use `scope="colgroup"` together with `colspan` for grouped column headers.

## Related components

- `DataTable`, `DataTableHead`, `DataTableBody` — enclosing components.
- `DataTableRow`, `DataTableTD` — row and cell.

---

Lily™ and Lily Design System™ are trademarks.
