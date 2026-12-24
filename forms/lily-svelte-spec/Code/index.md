# Code

An inline code span for displaying short code snippets within surrounding text.

## Canonical documentation

See [components/code/index.md](../../../components/code/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

```svelte
<script lang="ts">
  import Code from "./Code.svelte";
</script>

<p>Use <Code>Array.isArray()</Code> to check the value.</p>
```

## Files

- `Code.svelte` — Svelte 5 implementation using runes
- `Code.test.ts` — vitest + @testing-library/svelte tests
- `Code.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
