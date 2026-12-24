# MockupWindow

A box area that looks like a desktop window.

## Canonical documentation

See [components/mockup-window/index.md](../../../components/mockup-window/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

The frame and its contents form one image. Describe the preview in `label` and keep interactive controls outside the frame.

```svelte
<script lang="ts">
  import MockupWindow from "./MockupWindow.svelte";
</script>

<MockupWindow label="Document saved successfully"
  ><span>Document saved successfully</span></MockupWindow
>
```

## Files

- `MockupWindow.svelte` — Svelte 5 implementation using runes
- `MockupWindow.test.ts` — vitest + @testing-library/svelte tests
- `MockupWindow.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
