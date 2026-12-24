# DateField

Ask for a familiar date, such as a birthday, using separate text fields for its parts. Tab moves between the fields in their displayed order. Each requests a numeric keyboard.

## Props

- `label` names the fieldset through its legend. Supply `yearLabel`, `monthLabel` and `dayLabel` for the parts you show.
- `precision` selects the parts and value format. Use `day` (default) for `YYYY-MM-DD`, `month` for `YYYY-MM`, or `year` for `YYYY`.
- `order` controls the displayed order. Choose `ymd` (default), `dmy` or `mdy`. The value always starts with the year.
- `autocomplete="bday"` gives each part its corresponding birthday autofill hint.
- `required` applies to every displayed part. `disabled` disables the fieldset.
- `id` overrides the generated base for the input, description and error ids.
- `description` and `error` supply text below the fields.
- `aria-describedby` adds space-separated instruction IDs after the description and error. The fieldset references each ID once.

Use `bind:value` to track edits. The value is an empty string while a displayed part is missing or contains non-digits. Completed parts are padded in the value, so typing `3` for March can produce `2019-03` while the field still shows `3`. Validate calendar dates in your application.

## Form submission

With `name="start"` and `precision="month"`, the form sends `start-year` and `start-month`. Set `form` to the id of a separate form to associate every part with it. A reset restores the initial date when it matches the current precision. Cancelling the reset preserves partial edits. If you change one part immediately after a reset, the other parts still reset.

## Usage

```svelte
<script lang="ts">
  import DateField from "./DateField.svelte";

  let start = $state("");
</script>

<DateField
  dayLabel="Day"
  monthLabel="Month"
  yearLabel="Year"
  label="Start date"
  bind:value={start}
/>
```

```svelte
<script lang="ts">
  import DateField from "./DateField.svelte";

  let end = $state("");
  let error = $derived(end === "" ? "Please choose a date." : undefined);
</script>

<DateField
  dayLabel="Day"
  monthLabel="Month"
  yearLabel="Year"
  label="End date"
  bind:value={end}
  {error}
  required
/>
```

```svelte
<script lang="ts">
  import DateField from "./DateField.svelte";

  let birthday = $state("");
</script>

<DateField
  dayLabel="Day"
  monthLabel="Month"
  yearLabel="Year"
  label="Birthday"
  bind:value={birthday}
  autocomplete="bday"
/>
```

```svelte
<script lang="ts">
  import DateField from "./DateField.svelte";

  let deadline = $state("");
</script>

<DateField
  dayLabel="Day"
  monthLabel="Month"
  yearLabel="Year"
  label="Deadline"
  id="deadline-field"
  bind:value={deadline}
  description="Must be a future date."
/>
```

## Accessibility

Each input has its own visible label. The fieldset references the description and error through `aria-describedby`. An error marks each displayed input with `aria-invalid="true"` and appears in a paragraph with `role="alert"`.

## Related components

- `DateInput` — bare `<input type="date">`.
- `DateRange` — paired start/end date inputs.
- `Field` — generic field wrapper for any input.

---

Lily™ and Lily Design System™ are trademarks.
