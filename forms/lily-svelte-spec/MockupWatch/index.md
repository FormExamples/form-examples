# MockupWatch

A box area that looks like a smart watch.

## Canonical documentation

See [components/mockup-watch/index.md](../../../components/mockup-watch/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

The frame and its contents form one image. Describe the preview in `label` and keep interactive controls outside the frame.

```svelte
<script lang="ts">
  import MockupWatch from "./MockupWatch.svelte";
</script>

<MockupWatch label="Timer with five minutes left"
  ><span>Timer with five minutes left</span></MockupWatch
>
```

## Files

- `MockupWatch.svelte` — Svelte 5 implementation using runes
- `MockupWatch.test.ts` — vitest + @testing-library/svelte tests
- `MockupWatch.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
