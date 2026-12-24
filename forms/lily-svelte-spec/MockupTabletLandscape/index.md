# MockupTabletLandscape

A box area that looks like a tablet computer in landscape mode.

## Canonical documentation

See [components/mockup-tablet-landscape/index.md](../../../components/mockup-tablet-landscape/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

The frame and its contents form one image. Describe the preview in `label` and keep interactive controls outside the frame.

```svelte
<script lang="ts">
  import MockupTabletLandscape from "./MockupTabletLandscape.svelte";
</script>

<MockupTabletLandscape label="Monthly calendar for June"
  ><span>Monthly calendar for June</span></MockupTabletLandscape
>
```

## Files

- `MockupTabletLandscape.svelte` — Svelte 5 implementation using runes
- `MockupTabletLandscape.test.ts` — vitest + @testing-library/svelte tests
- `MockupTabletLandscape.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
