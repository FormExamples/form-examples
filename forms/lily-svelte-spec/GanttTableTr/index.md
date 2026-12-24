# GanttTableTr

A single row within a `GanttTable` grid. Renders a native `<tr>` element containing `GanttTableTD` cells for each time period, along with optional `<th>` header cells.

## What it is

A Svelte 5 structural wrapper that renders `<tr class="gantt-table-tr ...">{children}</tr>`. It carries no internal state, no explicit ARIA role (the `<tr>` has an implicit `row` role inside a grid), and no styling.

## What it does

- Renders `<tr class="gantt-table-tr ...">` around the `children` snippet.
- Spreads any additional HTML attributes onto the `<tr>`.

## When to use it

- Inside `GanttTableThead` for header rows containing `<th>` column labels.
- Inside `GanttTableTbody` for task rows that mix `<th>` task labels with `GanttTableTD` time-period cells.
- Inside `GanttTableTfoot` for summary rows.

## When not to use it

- For rows in non-Gantt tables. Use `DataTableRow`, `CalendarTableRow`, `KanbanTableRow`, or `TableRow`.
- Outside a `GanttTable` family - a bare `<tr>` is invalid HTML.

## How to use it

Place inside `GanttTableThead`, `GanttTableTbody`, or `GanttTableTfoot`. Add cells as children.

## Props

- `class` (string, optional) - CSS class appended after the base `gantt-table-tr` class.
- `children` (Snippet, required) - Cells (`GanttTableTD` and/or native `<th>`).
- `...restProps` - Additional HTML attributes spread onto the `<tr>`.

## Usage

```svelte
<script lang="ts">
  import GanttTable from "../GanttTable/GanttTable.svelte";
  import GanttTableTbody from "../GanttTableTbody/GanttTableTbody.svelte";
  import GanttTableTr from "./GanttTableTr.svelte";
  import GanttTableTD from "../GanttTableTD/GanttTableTD.svelte";
</script>

<GanttTable label="Project schedule">
  <GanttTableTbody>
    <GanttTableTr>
      <th scope="row">Design</th>
      <GanttTableTD active>---</GanttTableTD>
      <GanttTableTD />
    </GanttTableTr>
  </GanttTableTbody>
</GanttTable>
```

```svelte
<script lang="ts">
  import GanttTable from "../GanttTable/GanttTable.svelte";
  import GanttTableThead from "../GanttTableThead/GanttTableThead.svelte";
  import GanttTableTr from "./GanttTableTr.svelte";
</script>

<GanttTable label="Project schedule">
  <GanttTableThead>
    <GanttTableTr>
      <th scope="col">Task</th><th scope="col">Week 1</th><th scope="col">Week 2</th><th scope="col"
        >Week 3</th
      >
    </GanttTableTr>
  </GanttTableThead>
</GanttTable>
```

```svelte
<script lang="ts">
  import GanttTable from "../GanttTable/GanttTable.svelte";
  import GanttTableTbody from "../GanttTableTbody/GanttTableTbody.svelte";
  import GanttTableTr from "./GanttTableTr.svelte";
  import GanttTableTD from "../GanttTableTD/GanttTableTD.svelte";
  const task = { name: "Build", periods: [false, true, true, false] };
</script>

<GanttTable label="Project schedule">
  <GanttTableTbody>
    <GanttTableTr>
      <th scope="row">{task.name}</th>
      {#each task.periods as p, index}
        <GanttTableTD
          active={index === 0}
          data-scheduled={p}>{p ? "Build" : ""}</GanttTableTD
        >
      {/each}
    </GanttTableTr>
  </GanttTableTbody>
</GanttTable>
```

```svelte
<script lang="ts">
  import GanttTable from "../GanttTable/GanttTable.svelte";
  import GanttTableTbody from "../GanttTableTbody/GanttTableTbody.svelte";
  import GanttTableTr from "./GanttTableTr.svelte";
  import GanttTableTD from "../GanttTableTD/GanttTableTD.svelte";
</script>

<GanttTable label="Project schedule">
  <GanttTableTbody>
    <GanttTableTr
      class="critical-path"
      data-testid="row-critical"
    >
      <th scope="row">Launch</th>
      <GanttTableTD />
      <GanttTableTD active>◆</GanttTableTD>
    </GanttTableTr>
  </GanttTableTbody>
</GanttTable>
```

```svelte
<script lang="ts">
  import GanttTable from "../GanttTable/GanttTable.svelte";
  import GanttTableTbody from "../GanttTableTbody/GanttTableTbody.svelte";
  import GanttTableTr from "./GanttTableTr.svelte";
  import GanttTableTD from "../GanttTableTD/GanttTableTD.svelte";
  const rows = [
    { name: "Scope", scheduled: [true] },
    { name: "Build", scheduled: [false] },
  ];
</script>

<GanttTable label="Project schedule">
  <GanttTableTbody>
    {#each rows as r}
      <GanttTableTr>
        <th scope="row">{r.name}</th>
        {#each r.scheduled as planned}
          <GanttTableTD data-scheduled={planned}>{planned ? r.name : ""}</GanttTableTD>
        {/each}
      </GanttTableTr>
    {/each}
  </GanttTableTbody>
</GanttTable>
```

## Accessibility

- `<tr>` has an implicit role of `row` when inside a grid; no explicit role is added.
- Column headers should use native `<th scope="col">` within header rows.
- Row header cells (the leftmost task label) should use `<th scope="row">`.

## Related components

- `GanttTable` - parent grid.
- `GanttTableThead` / `GanttTableTbody` / `GanttTableTfoot` - structural sections.
- `GanttTableTD` - time-period data cell with active/selected state.
- `GanttTableTH` - column definition element.
- `DataTableRow`, `CalendarTableRow`, `KanbanTableRow`, `TableRow` - row variants in other table families.

---

Lily™ and Lily Design System™ are trademarks.
