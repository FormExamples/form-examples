# AreaChart

An area chart visualization showing sized components in continuous data.

## Canonical documentation

See [components/area-chart/index.md](../../../components/area-chart/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Describe the main finding in `label`. Put the drawing in the default snippet and the exact values in `dataTable`, so the table remains accessible alongside the graphic.

```svelte
<script lang="ts">
  import AreaChart from "./AreaChart.svelte";
</script>

<AreaChart label="Library visits rose from 12 to 20">
  <svg
    width="220"
    height="68"
    viewBox="0 0 220 68"
    aria-hidden="true"
    ><path
      d="M10 64V34L110 44L210 14V64Z"
      fill="currentColor"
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
</AreaChart>
```

## Files

- `AreaChart.svelte` — Svelte 5 implementation using runes
- `AreaChart.test.ts` — vitest + @testing-library/svelte tests
- `AreaChart.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
