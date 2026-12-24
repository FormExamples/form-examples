# ScreenReaderSpan

A visually hidden span of text intended for screen readers to provide more descriptive labels.

## Canonical documentation

See [components/screen-reader-span/index.md](../../../components/screen-reader-span/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

```svelte
<script lang="ts">
  import ScreenReaderSpan from "./ScreenReaderSpan.svelte";
</script>

<a href="/agenda">Download<ScreenReaderSpan>meeting agenda (PDF)</ScreenReaderSpan></a>
```

## Files

- `ScreenReaderSpan.svelte` — Svelte 5 implementation using runes
- `ScreenReaderSpan.test.ts` — vitest + @testing-library/svelte tests
- `ScreenReaderSpan.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
