# GanttTableTH

A column header cell within a `GanttTable`. Renders a `<th scope="col">` element, intended to live inside a `GanttTableTr` within `GanttTableThead`, where it labels a time-period column.

## What it is

A Svelte 5 component that renders `<th class="gantt-table-th ..." scope="col">` with optional `colspan` and `rowspan` attributes. Renders header text via `children`.

## What it does

- Renders `<th>` with `scope="col"` by default.
- Set `rowspan={0}` to span the remaining rows in the group. Use a positive `colspan` for a header over multiple columns.
- Accepts an alternative `scope` (e.g. `"colgroup"`).
- Renders header text via `children`.
- Spreads additional HTML attributes onto the `<th>`.

## When to use it

- For time-period column headers (days, weeks, months, milestones).
- For grouped header cells (e.g. a quarter spanning three months) via `colspan`.

## When not to use it

- For task data cells — use `GanttTableTD`.
- For row headers — use a `<th scope="row">` directly inside `GanttTableTr`.
- For column-wide styling hooks via `<colgroup>` / `<col>` — write those directly inside `GanttTable`.

## How to use it

Place `GanttTableTH` elements inside a `GanttTableTr` within `GanttTableThead`, one per time-period column.

## Props

- `class` (string, optional) - CSS class appended after the base `gantt-table-th` class.
- `colspan` (number, optional) - Number of columns this header spans.
- `rowspan` (number, optional) - Number of rows this header spans.
- `scope` (`"col" | "row" | "colgroup" | "rowgroup"`, default `"col"`).
- `children` (Snippet, optional) - Header cell content.
- `...restProps` - Additional HTML attributes spread onto the `<th>`.

## Usage

### Weekly columns

```svelte
<script lang="ts">
  import GanttTable from "../GanttTable/GanttTable.svelte";
  import GanttTableThead from "../GanttTableThead/GanttTableThead.svelte";
  import GanttTableTbody from "../GanttTableTbody/GanttTableTbody.svelte";
  import GanttTableTr from "../GanttTableTr/GanttTableTr.svelte";
  import GanttTableTH from "./GanttTableTH.svelte";
  import GanttTableTD from "../GanttTableTD/GanttTableTD.svelte";
</script>

<GanttTable label="Project schedule">
  <GanttTableThead>
    <GanttTableTr>
      <GanttTableTH>Task</GanttTableTH>
      <GanttTableTH>W1</GanttTableTH>
      <GanttTableTH>W2</GanttTableTH>
      <GanttTableTH>W3</GanttTableTH>
      <GanttTableTH>W4</GanttTableTH>
    </GanttTableTr>
  </GanttTableThead>
  <GanttTableTbody>
    <GanttTableTr>
      <th scope="row">Design</th>
      <GanttTableTD />
      <GanttTableTD />
      <GanttTableTD />
      <GanttTableTD />
    </GanttTableTr>
  </GanttTableTbody>
</GanttTable>
```

### Grouped quarter and month headers

```svelte
<script lang="ts">
  import GanttTable from "../GanttTable/GanttTable.svelte";
  import GanttTableThead from "../GanttTableThead/GanttTableThead.svelte";
  import GanttTableTr from "../GanttTableTr/GanttTableTr.svelte";
  import GanttTableTH from "./GanttTableTH.svelte";
</script>

<GanttTable label="Project schedule">
  <GanttTableThead>
    <GanttTableTr>
      <GanttTableTH rowspan={2}>Task</GanttTableTH>
      <GanttTableTH
        colspan={3}
        scope="colgroup">Q1</GanttTableTH
      >
      <GanttTableTH
        colspan={3}
        scope="colgroup">Q2</GanttTableTH
      >
    </GanttTableTr>
    <GanttTableTr>
      <GanttTableTH>Jan</GanttTableTH>
      <GanttTableTH>Feb</GanttTableTH>
      <GanttTableTH>Mar</GanttTableTH>
      <GanttTableTH>Apr</GanttTableTH>
      <GanttTableTH>May</GanttTableTH>
      <GanttTableTH>Jun</GanttTableTH>
    </GanttTableTr>
  </GanttTableThead>
</GanttTable>
```

### Dynamic column headers

```svelte
<script lang="ts">
  import GanttTable from "../GanttTable/GanttTable.svelte";
  import GanttTableThead from "../GanttTableThead/GanttTableThead.svelte";
  import GanttTableTr from "../GanttTableTr/GanttTableTr.svelte";
  import GanttTableTH from "./GanttTableTH.svelte";
  const weeks = [1, 2, 3, 4];
</script>

<GanttTable label="Project schedule">
  <GanttTableThead>
    <GanttTableTr>
      <GanttTableTH>Task</GanttTableTH>
      {#each weeks as w}<GanttTableTH>W{w}</GanttTableTH>{/each}
    </GanttTableTr>
  </GanttTableThead>
</GanttTable>
```

## Accessibility

- `<th scope="col">` associates the header with its column for assistive tech.
- Use `scope="colgroup"` together with `colspan` for grouped column headers.

## Related components

- `GanttTable` - parent grid.
- `GanttTableThead` / `GanttTableTbody` / `GanttTableTfoot` - sections.
- `GanttTableTr` - row wrapper.
- `GanttTableTD` - data cell primitive.
- `DataTableTH`, `CalendarTableTH`, `KanbanTableTH`, `TableTH` - sibling header-cell components in other tables.

---

Lily™ and Lily Design System™ are trademarks.
