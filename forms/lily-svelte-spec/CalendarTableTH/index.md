# CalendarTableTH

A column header cell within a `CalendarTable`. Renders a `<th scope="col">` element, intended to live inside a `CalendarTableRow` within `CalendarTableHead`.

## What it is

A headless Svelte 5 element rendering `<th class="calendar-table-th ..." scope="col">`, with optional `colspan` and `rowspan`. Category: calendar grid column-header primitive.

## What it does

- Renders `<th>` with `scope="col"` by default.
- Set `rowspan={0}` to span the remaining rows in the group. Use a positive `colspan` for a header over multiple columns.
- Accepts an alternative `scope` (e.g. `"colgroup"`).
- Renders header text via `children`.
- Spreads additional HTML attributes onto the `<th>`.

## When to use it

- For day-of-week labels and other column headers in a calendar grid.
- For grouped headers spanning multiple day columns via `colspan`.

## When not to use it

- For data cells — use `CalendarTableTD`.
- For row headers — use a `<th scope="row">` directly inside `CalendarTableRow`.
- For column-wide styling hooks via `<colgroup>` / `<col>` — write those directly inside `CalendarTable`.

## How to use it

Import `CalendarTableTH` and place inside a `CalendarTableRow` within `CalendarTableHead`.

## Props

- `class` — string, default `""`. CSS class appended to `calendar-table-th`.
- `colspan` — number, optional. Number of columns this header spans.
- `rowspan` — number, optional. Number of rows this header spans.
- `scope` — `"col" | "row" | "colgroup" | "rowgroup"`, default `"col"`.
- `children` — Snippet, optional. Header cell content.
- `...restProps` — additional HTML attributes spread onto the `<th>`.

## Usage

### Day-of-week headers

```svelte
<script lang="ts">
  import CalendarTable from "../CalendarTable/CalendarTable.svelte";
  import CalendarTableHead from "../CalendarTableHead/CalendarTableHead.svelte";
  import CalendarTableBody from "../CalendarTableBody/CalendarTableBody.svelte";
  import CalendarTableRow from "../CalendarTableRow/CalendarTableRow.svelte";
  import CalendarTableTH from "./CalendarTableTH.svelte";
  import CalendarTableTD from "../CalendarTableTD/CalendarTableTD.svelte";
</script>

<CalendarTable label="January 2025">
  <CalendarTableHead>
    <CalendarTableRow>
      <CalendarTableTH>Sun</CalendarTableTH>
      <CalendarTableTH>Mon</CalendarTableTH>
      <CalendarTableTH>Tue</CalendarTableTH>
      <CalendarTableTH>Wed</CalendarTableTH>
      <CalendarTableTH>Thu</CalendarTableTH>
      <CalendarTableTH>Fri</CalendarTableTH>
      <CalendarTableTH>Sat</CalendarTableTH>
    </CalendarTableRow>
  </CalendarTableHead>
  <CalendarTableBody>
    <CalendarTableRow>
      {#each [1, 2, 3, 4, 5, 6, 7] as d}
        <CalendarTableTD>{d}</CalendarTableTD>
      {/each}
    </CalendarTableRow>
  </CalendarTableBody>
</CalendarTable>
```

### Spanned header

```svelte
<script lang="ts">
  import CalendarTable from "../CalendarTable/CalendarTable.svelte";
  import CalendarTableHead from "../CalendarTableHead/CalendarTableHead.svelte";
  import CalendarTableRow from "../CalendarTableRow/CalendarTableRow.svelte";
  import CalendarTableTH from "./CalendarTableTH.svelte";
</script>

<CalendarTable label="Week">
  <CalendarTableHead>
    <CalendarTableRow>
      <CalendarTableTH
        colspan={5}
        scope="colgroup">Weekdays</CalendarTableTH
      >
      <CalendarTableTH
        colspan={2}
        scope="colgroup">Weekend</CalendarTableTH
      >
    </CalendarTableRow>
  </CalendarTableHead>
</CalendarTable>
```

## Accessibility

- `<th scope="col">` associates the header with its column for assistive tech.
- Use `scope="colgroup"` together with `colspan` for grouped column headers.

## Related components

- `CalendarTable`, `CalendarTableHead`, `CalendarTableBody`, `CalendarTableFoot`, `CalendarTableRow`, `CalendarTableTD`.
- `DataTableTH`, `GanttTableTH`, `KanbanTableTH`, `TableTH` — sibling header-cell components in other tables.

---

Lily™ and Lily Design System™ are trademarks.
