# ProgressBar

A horizontal progress indicator.

## Props

- `class`: `string` — extra CSS classes.
- `label`: `string` — accessible label.
- `value`: `number` — current value.
- `min`: `number` (default 0) — minimum.
- `max`: `number` (default 100) — maximum.

## Usage

### Updating the value

Supply a finite `value` between `min` and `max`. The component forwards finite values without clamping. Provide localized `aria-valuetext` when a count is clearer than a percentage. For an unknown total, use `Progress` without a value.

```svelte
<script lang="ts">
  import ProgressBar from "./ProgressBar.svelte";
  let completed = $state(2);
  const total = 5;
</script>

<ProgressBar
  label="Files uploaded"
  value={completed}
  max={total}
  aria-valuetext={`${completed} of ${total} files`}
/>
<button
  type="button"
  onclick={() => (completed += 1)}
  disabled={completed >= total}>Finish file</button
>
```

## Accessibility

The root exposes the `progressbar` role. Give each indicator a distinct accessible name.

---

Lily™ and Lily Design System™ are trademarks.
