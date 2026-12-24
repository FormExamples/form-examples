# MockupTabletPortrait

A box area that looks like a tablet computer in portrait mode.

## Canonical documentation

See [components/mockup-tablet-portrait/index.md](../../../components/mockup-tablet-portrait/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

The frame and its contents form one image. Describe the preview in `label` and keep interactive controls outside the frame.

```svelte
<script lang="ts">
  import MockupTabletPortrait from "./MockupTabletPortrait.svelte";
</script>

<MockupTabletPortrait label="Contents of the travel guide"
  ><span>Contents of the travel guide</span></MockupTabletPortrait
>
```

## Files

- `MockupTabletPortrait.svelte` — Svelte 5 implementation using runes
- `MockupTabletPortrait.test.ts` — vitest + @testing-library/svelte tests
- `MockupTabletPortrait.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
