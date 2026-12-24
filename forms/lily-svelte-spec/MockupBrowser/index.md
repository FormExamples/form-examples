# MockupBrowser

A box area that looks like a web browser.

## Canonical documentation

See [components/mockup-browser/index.md](../../../components/mockup-browser/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

The frame and its contents form one image. Describe the preview in `label` and keep interactive controls outside the frame.

```svelte
<script lang="ts">
  import MockupBrowser from "./MockupBrowser.svelte";
</script>

<MockupBrowser label="Search results for libraries"
  ><span>Search results for libraries</span></MockupBrowser
>
```

## Files

- `MockupBrowser.svelte` — Svelte 5 implementation using runes
- `MockupBrowser.test.ts` — vitest + @testing-library/svelte tests
- `MockupBrowser.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
