# StatusTag

A tag showing the current status of a task.

## Canonical documentation

See [components/status-tag/index.md](../../../components/status-tag/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Put the status in the visible text. Add `label` to supply hidden context when there is no visible caption. The tag is static.

```svelte
<script lang="ts">
  import StatusTag from "./StatusTag.svelte";
</script>

<StatusTag
  type="success"
  label="Order status">Dispatched</StatusTag
>
```

## Files

- `StatusTag.svelte` — Svelte 5 implementation using runes
- `StatusTag.test.ts` — vitest + @testing-library/svelte tests
- `StatusTag.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
