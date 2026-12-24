# LineChart

A line chart visualization connecting data points to display data.

## Canonical documentation

See [components/line-chart/index.md](../../../components/line-chart/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Describe the main finding in `label`. Put the drawing in the default snippet and the exact values in `dataTable`, so the table remains accessible alongside the graphic.

```svelte
<script lang="ts">
  import LineChart from "./LineChart.svelte";
</script>

<LineChart label="Library visits fell on Wednesday and rose on Friday">
  <svg
    width="220"
    height="68"
    viewBox="0 0 220 68"
    aria-hidden="true"
    ><polyline
      points="10,34 110,44 210,14"
      fill="none"
      stroke="currentColor"
      stroke-width="3"
    /></svg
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
</LineChart>
```

## Files

- `LineChart.svelte` — Svelte 5 implementation using runes
- `LineChart.test.ts` — vitest + @testing-library/svelte tests
- `LineChart.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
