# CalendarDayTable

A grid of the time slots of one day: one row per slot.

## Canonical documentation

See [components/calendar-day-table/index.md](../../../components/calendar-day-table/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

Use one row per time slot. Arrow Down moves to the next activity in the same column. Home returns to that row’s time.

```svelte
<script lang="ts">
  import CalendarDayTable from "./CalendarDayTable.svelte";
</script>

<CalendarDayTable label="Monday 6 January 2025">
  <thead>
    <tr>
      <th scope="col">Time</th>
      <th scope="col">Activity</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>09:00</td>
      <td>Planning</td>
    </tr>
    <tr>
      <td>10:00</td>
      <td>Design review</td>
    </tr>
    <tr>
      <td>11:00</td>
      <td>Break</td>
    </tr>
  </tbody>
</CalendarDayTable>
```

## Files

- `CalendarDayTable.svelte` — Svelte 5 implementation using runes
- `CalendarDayTable.test.ts` — vitest + @testing-library/svelte tests
- `CalendarDayTable.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
