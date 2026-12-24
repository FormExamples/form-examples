# GanttTableTD

A single cell within a `GanttTableTr` representing a time period in the Gantt grid. Renders a `<td>` with `role="gridcell"` and uses `active` to set the initial tab stop.

## What it is

A Svelte 5 component that renders `<td class="gantt-table-td ..." role="gridcell">` with the optional `children` snippet as content.

## What it does

- Renders `<td class="gantt-table-td ..." role="gridcell">`.
- With `active`, the cell has `tabindex="0"`.
- Other cells have `tabindex="-1"`. Arrow keys can still move focus to them.
- Renders the `children` snippet if provided; otherwise the cell is empty (representing an inactive time period).
- Spreads additional HTML attributes onto the `<td>`.

## When to use it

- To represent a single time-period cell for a task in a Gantt chart.
- Empty cells for inactive periods, and filled cells with bars or markers for active periods.

## When not to use it

- For non-grid tabular data cells. Use `DataTableTD` or `TableTD`.
- For calendar dates or kanban statuses. Use `CalendarTableTD` or `KanbanTableTD`.
- For column headers. Use native `<th>` inside a `GanttTableTr`.

## How to use it

Inside a `GanttTableTr`, place one `GanttTableTD` per time-period column. Use the content of each cell to show scheduled work. Set `active` on one cell to choose where Tab enters the grid.

## Props

- `class` (string, optional) - CSS class appended after the base `gantt-table-td` class.
- `active` (boolean, default `false`) - Sets the initial tab stop for keyboard navigation.
- `children` (Snippet, optional) - Cell content, e.g. bar markers or duration text.
- `...restProps` - Additional HTML attributes spread onto the `<td>`.

## Usage

```svelte
<script lang="ts">
  import GanttTable from "../GanttTable/GanttTable.svelte";
  import GanttTableTbody from "../GanttTableTbody/GanttTableTbody.svelte";
  import GanttTableTr from "../GanttTableTr/GanttTableTr.svelte";
  import GanttTableTD from "./GanttTableTD.svelte";
</script>

<GanttTable label="Project schedule">
  <GanttTableTbody>
    <GanttTableTr>
      <th scope="row">Task A</th>
      <GanttTableTD active>---</GanttTableTD>
      <GanttTableTD />
      <GanttTableTD />
    </GanttTableTr>
  </GanttTableTbody>
</GanttTable>
```

```svelte
<script lang="ts">
  import GanttTable from "../GanttTable/GanttTable.svelte";
  import GanttTableTbody from "../GanttTableTbody/GanttTableTbody.svelte";
  import GanttTableTr from "../GanttTableTr/GanttTableTr.svelte";
  import GanttTableTD from "./GanttTableTD.svelte";
</script>

<GanttTable label="Project schedule">
  <GanttTableTbody>
    <GanttTableTr>
      <th scope="row">Launch</th>
      <GanttTableTD />
      <GanttTableTD active>◆</GanttTableTD>
      <GanttTableTD />
    </GanttTableTr>
  </GanttTableTbody>
</GanttTable>
```

```svelte
<script lang="ts">
  import GanttTable from "../GanttTable/GanttTable.svelte";
  import GanttTableTbody from "../GanttTableTbody/GanttTableTbody.svelte";
  import GanttTableTr from "../GanttTableTr/GanttTableTr.svelte";
  import GanttTableTD from "./GanttTableTD.svelte";
  const period = [false, true, true, false];
</script>

<GanttTable label="Project schedule">
  <GanttTableTbody>
    <GanttTableTr>
      <th scope="row">Build</th>
      {#each period as scheduled, index}
        <GanttTableTD
          active={index === 0}
          data-scheduled={scheduled}>{scheduled ? "Build" : ""}</GanttTableTD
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
  import GanttTableTr from "../GanttTableTr/GanttTableTr.svelte";
  import GanttTableTD from "./GanttTableTD.svelte";
</script>

<GanttTable label="Project schedule">
  <GanttTableTbody>
    <GanttTableTr>
      <th scope="row">QA</th>
      <GanttTableTD
        active
        class="critical"
        data-testid="cell-qa-w1"
        onclick={() => console.log("clicked")}
      >
        ●
      </GanttTableTD>
    </GanttTableTr>
  </GanttTableTbody>
</GanttTable>
```

```svelte
<script lang="ts">
  import GanttTable from "../GanttTable/GanttTable.svelte";
  import GanttTableTbody from "../GanttTableTbody/GanttTableTbody.svelte";
  import GanttTableTr from "../GanttTableTr/GanttTableTr.svelte";
  import GanttTableTD from "./GanttTableTD.svelte";
  let focused = $state(0);
</script>

<GanttTable label="Project schedule">
  <GanttTableTbody>
    <GanttTableTr>
      <th scope="row">Review</th>
      {#each [0, 1, 2] as i}
        <GanttTableTD
          active={focused === i}
          onfocus={() => (focused = i)}
        >
          {focused === i ? "▮" : ""}
        </GanttTableTD>
      {/each}
    </GanttTableTr>
  </GanttTableTbody>
</GanttTable>
```

## Accessibility

- `role="gridcell"` identifies the cell as part of the grid.
- Moving focus leaves selection unchanged. Supply `aria-selected` only for a grid that lets users select cells.
- Inactive cells use `tabindex="-1"` so they are not in the Tab sequence, but consumers can focus them programmatically during Arrow-key navigation.
- The grid-level Arrow-key handlers must be implemented by the consumer.

## Related components

- `GanttTable` - parent grid.
- `GanttTableTr` - row wrapper (`<tr>`).
- `GanttTableThead` / `GanttTableTbody` / `GanttTableTfoot` - sections.
- `GanttTableTH` - column definition (`<col>`).
- `DataTableTD`, `CalendarTableTD`, `KanbanTableTD`, `TableTD` - data-cell variants in other table families.

---

Lily™ and Lily Design System™ are trademarks.
