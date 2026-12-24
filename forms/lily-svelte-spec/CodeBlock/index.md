# CodeBlock

A block of formatted code with optional line numbers and line highlighting.

## Canonical documentation

See [components/code-block/index.md](../../../components/code-block/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

```svelte
<script lang="ts">
  import CodeBlock from "./CodeBlock.svelte";
</script>

<CodeBlock label="Print a greeting"><code>console.log("Hello");</code></CodeBlock>
```

## Files

- `CodeBlock.svelte` — Svelte 5 implementation using runes
- `CodeBlock.test.ts` — vitest + @testing-library/svelte tests
- `CodeBlock.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
