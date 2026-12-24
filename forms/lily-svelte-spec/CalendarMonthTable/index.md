# CalendarMonthTable

A grid of the days of one month: week rows by seven day columns.

## Canonical documentation

See [components/calendar-month-table/index.md](../../../components/calendar-month-table/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

Supply the weekday headings and one row per week. Moving focus leaves the selected date unchanged. Use `aria-current="date"` for today.

```svelte
<script lang="ts">
  import CalendarMonthTable from "./CalendarMonthTable.svelte";
</script>

<CalendarMonthTable label="February 2027">
  <thead>
    <tr>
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
      <td>1</td>
      <td>2</td>
      <td>3</td>
      <td>4</td>
      <td>5</td>
      <td>6</td>
      <td>7</td>
    </tr>
    <tr>
      <td>8</td>
      <td>9</td>
      <td>10</td>
      <td>11</td>
      <td>12</td>
      <td>13</td>
      <td>14</td>
    </tr>
    <tr>
      <td>15</td>
      <td>16</td>
      <td>17</td>
      <td>18</td>
      <td>19</td>
      <td>20</td>
      <td>21</td>
    </tr>
    <tr>
      <td>22</td>
      <td>23</td>
      <td>24</td>
      <td>25</td>
      <td>26</td>
      <td>27</td>
      <td>28</td>
    </tr>
  </tbody>
</CalendarMonthTable>
```

## Files

- `CalendarMonthTable.svelte` — Svelte 5 implementation using runes
- `CalendarMonthTable.test.ts` — vitest + @testing-library/svelte tests
- `CalendarMonthTable.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
