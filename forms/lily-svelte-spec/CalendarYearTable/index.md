# CalendarYearTable

A grid of the twelve months of one year (typically 3 x 4 or 4 x 3 month cells).

## Canonical documentation

See [components/calendar-year-table/index.md](../../../components/calendar-year-table/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

Group months into rows in the order you present them. Control + End moves to the last month. Add `data-consumer-keys` when your application manages keyboard navigation and tab stops.

```svelte
<script lang="ts">
  import CalendarYearTable from "./CalendarYearTable.svelte";
</script>

<CalendarYearTable label="2025">
  <tbody>
    <tr>
      <td>January</td>
      <td>February</td>
      <td>March</td>
    </tr>
    <tr>
      <td>April</td>
      <td>May</td>
      <td>June</td>
    </tr>
    <tr>
      <td>July</td>
      <td>August</td>
      <td>September</td>
    </tr>
    <tr>
      <td>October</td>
      <td>November</td>
      <td>December</td>
    </tr>
  </tbody>
</CalendarYearTable>
```

## Files

- `CalendarYearTable.svelte` — Svelte 5 implementation using runes
- `CalendarYearTable.test.ts` — vitest + @testing-library/svelte tests
- `CalendarYearTable.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
