# BarChart

A horizontal bar chart visualization for displaying data.

## Canonical documentation

See [components/bar-chart/index.md](../../../components/bar-chart/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Describe the main finding in `label`. Put the drawing in the default snippet and the exact values in `dataTable`, so the table remains accessible alongside the graphic.

```svelte
<script lang="ts">
  import BarChart from "./BarChart.svelte";
</script>

<BarChart label="Friday had the most library visits">
  <svg
    width="220"
    height="68"
    viewBox="0 0 220 68"
    aria-hidden="true"
    ><g fill="currentColor"
      ><rect
        x="0"
        y="4"
        width="120"
        height="14"
      /><rect
        x="0"
        y="26"
        width="80"
        height="14"
      /><rect
        x="0"
        y="48"
        width="200"
        height="14"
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
</BarChart>
```

## Files

- `BarChart.svelte` — Svelte 5 implementation using runes
- `BarChart.test.ts` — vitest + @testing-library/svelte tests
- `BarChart.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
