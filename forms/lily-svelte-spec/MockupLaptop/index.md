# MockupLaptop

A box area that looks like a laptop computer.

## Canonical documentation

See [components/mockup-laptop/index.md](../../../components/mockup-laptop/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

The frame and its contents form one image. Describe the preview in `label` and keep interactive controls outside the frame.

```svelte
<script lang="ts">
  import MockupLaptop from "./MockupLaptop.svelte";
</script>

<MockupLaptop label="Course overview with three lessons"
  ><span>Course overview with three lessons</span></MockupLaptop
>
```

## Files

- `MockupLaptop.svelte` — Svelte 5 implementation using runes
- `MockupLaptop.test.ts` — vitest + @testing-library/svelte tests
- `MockupLaptop.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
