# CalendarWeekTable

A grid of the seven days of one week as day columns.

## Canonical documentation

See [components/calendar-week-table/index.md](../../../components/calendar-week-table/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

Render the days in local week order. Arrow keys move between days and time slots. A cell handler can call `event.preventDefault()` to reserve a key.

```svelte
<script lang="ts">
  import CalendarWeekTable from "./CalendarWeekTable.svelte";
</script>

<CalendarWeekTable label="Week of 6 January 2025">
  <thead>
    <tr>
      <th scope="col">Time</th>
      <th scope="col">Mon</th>
      <th scope="col">Tue</th>
      <th scope="col">Wed</th>
      <th scope="col">Thu</th>
      <th scope="col">Fri</th>
      <th scope="col">Sat</th>
      <th scope="col">Sun</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>09:00</td>
      <td>Planning</td>
      <td>Writing</td>
      <td>Review</td>
      <td>Workshop</td>
      <td>Demo</td>
      <td>Closed</td>
      <td>Closed</td>
    </tr>
    <tr>
      <td>10:00</td>
      <td>Design</td>
      <td>Research</td>
      <td>Testing</td>
      <td>Support</td>
      <td>Retrospective</td>
      <td>Closed</td>
      <td>Closed</td>
    </tr>
  </tbody>
</CalendarWeekTable>
```

## Files

- `CalendarWeekTable.svelte` — Svelte 5 implementation using runes
- `CalendarWeekTable.test.ts` — vitest + @testing-library/svelte tests
- `CalendarWeekTable.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
