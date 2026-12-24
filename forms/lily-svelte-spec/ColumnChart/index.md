# ColumnChart

A vertical column chart visualization for displaying data.

## Canonical documentation

See [components/column-chart/index.md](../../../components/column-chart/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Describe the main finding in `label`. Put the drawing in the default snippet and the exact values in `dataTable`, so the table remains accessible alongside the graphic.

```svelte
<script lang="ts">
  import ColumnChart from "./ColumnChart.svelte";
</script>

<ColumnChart label="Library visits peaked on Friday">
  <svg
    width="220"
    height="68"
    viewBox="0 0 220 68"
    aria-hidden="true"
    ><g fill="currentColor"
      ><rect
        x="10"
        y="34"
        width="50"
        height="30"
      /><rect
        x="85"
        y="44"
        width="50"
        height="20"
      /><rect
        x="160"
        y="14"
        width="50"
        height="50"
      /></g
    ></svg
  >
  {#snippet dataTable()}
    <table>
      <caption>Library visits</caption>
      <thead><tr><th scope="col">Day</th><th scope="col">Visits</th></tr></thead>
      <tbody>
        <tr><th scope="row">Monday</th><td>12</td></tr>
        <tr><th scope="row">Wednesday</th><td>8</td></tr>
        <tr><th scope="row">Friday</th><td>20</td></tr>
      </tbody>
    </table>
  {/snippet}
</ColumnChart>
```

## Files

- `ColumnChart.svelte` — Svelte 5 implementation using runes
- `ColumnChart.test.ts` — vitest + @testing-library/svelte tests
- `ColumnChart.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
