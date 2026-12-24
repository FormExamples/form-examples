# MockupShell

A box area that looks like a terminal shell.

## Canonical documentation

See [components/mockup-shell/index.md](../../../components/mockup-shell/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

The frame and its contents form one image. Describe the preview in `label` and keep interactive controls outside the frame.

```svelte
<script lang="ts">
  import MockupShell from "./MockupShell.svelte";
</script>

<MockupShell label="Build completed successfully"
  ><span>Build completed successfully</span></MockupShell
>
```

## Files

- `MockupShell.svelte` — Svelte 5 implementation using runes
- `MockupShell.test.ts` — vitest + @testing-library/svelte tests
- `MockupShell.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
