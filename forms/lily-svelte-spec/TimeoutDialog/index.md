# TimeoutDialog

A modal dialog warning users before session timeout.

## Canonical documentation

See [components/timeout-dialog/index.md](../../../components/timeout-dialog/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

```svelte
<script lang="ts">
  import TimeoutDialog from "./TimeoutDialog.svelte";
  let warning = $state(false);
</script>

<button
  type="button"
  onclick={() => (warning = true)}>Show warning</button
>
<TimeoutDialog
  label="Session ending soon"
  bind:open={warning}
>
  <p>Your session will end in one minute.</p>
  <button
    type="button"
    onclick={() => (warning = false)}>Dismiss</button
  >
</TimeoutDialog>
```

Use `bind:open` so native dismissal updates the parent before the next warning. The application handles the timer and any session extension. With `dismissible={false}`, provide an explicit way to respond.

## Files

- `TimeoutDialog.svelte` — Svelte 5 implementation using runes
- `TimeoutDialog.test.ts` — vitest + @testing-library/svelte tests
- `TimeoutDialog.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
