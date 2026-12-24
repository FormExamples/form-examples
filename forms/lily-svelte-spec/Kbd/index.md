# Kbd

Show keyboard shortcuts and key combinations in a styled inline element.

## Canonical documentation

See [components/kbd/index.md](../../../components/kbd/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

```svelte
<script lang="ts">
  import Kbd from "./Kbd.svelte";
</script>

<p>Press <Kbd label="Escape">Esc</Kbd> to close the dialog.</p>
```

## Files

- `Kbd.svelte` — Svelte 5 implementation using runes
- `Kbd.test.ts` — vitest + @testing-library/svelte tests
- `Kbd.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
