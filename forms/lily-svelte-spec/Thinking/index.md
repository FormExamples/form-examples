# Thinking

A closed-by-default disclosure for an assistant's reasoning, with a streaming state.

## Canonical documentation

See [components/thinking/index.md](../../../components/thinking/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

Use a short label to identify the disclosure. `streaming` marks its contents as busy without forcing the disclosure open or closed. Keep the summary available during updates, or set `aria-disabled` to suspend user toggling.

```svelte
<script lang="ts">
  import Thinking from "./Thinking.svelte";
  let streaming = $state(true);
</script>

<Thinking
  label="Search progress"
  {streaming}
>
  <p>{streaming ? "Checking the catalogue." : "Found three titles."}</p>
</Thinking>
<button
  type="button"
  onclick={() => (streaming = false)}>Finish search</button
>
```

## Files

- `Thinking.svelte` — Svelte 5 implementation using runes
- `Thinking.test.ts` — vitest + @testing-library/svelte tests
- `Thinking.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
