# ScatterChart

A scatter chart visualization using dots to display data.

## Canonical documentation

See [components/scatter-chart/index.md](../../../components/scatter-chart/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Describe the main finding in `label`. Put the drawing in the default snippet and the exact values in `dataTable`, so the table remains accessible alongside the graphic.

```svelte
<script lang="ts">
  import ScatterChart from "./ScatterChart.svelte";
</script>

<ScatterChart label="Library visits ranged from 8 to 20">
  <svg
    width="220"
    height="68"
    viewBox="0 0 220 68"
    aria-hidden="true"
    ><g fill="currentColor"
      ><circle
        cx="10"
        cy="34"
        r="5"
      /><circle
        cx="110"
        cy="44"
        r="5"
      /><circle
        cx="210"
        cy="14"
        r="5"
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
</ScatterChart>
```

## Files

- `ScatterChart.svelte` — Svelte 5 implementation using runes
- `ScatterChart.test.ts` — vitest + @testing-library/svelte tests
- `ScatterChart.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
