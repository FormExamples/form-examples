# Question

A question is anything that asks for information, invites a response, tests knowledge, etc.

## Canonical documentation

See [components/question/index.md](../../../components/question/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

```svelte
<script lang="ts">
  import Question from "./Question.svelte";
</script>

<Question label="Delivery question">When can I collect my order?</Question>
```

## Files

- `Question.svelte` — Svelte 5 implementation using runes
- `Question.test.ts` — vitest + @testing-library/svelte tests
- `Question.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
