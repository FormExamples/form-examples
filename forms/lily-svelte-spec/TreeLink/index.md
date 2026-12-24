# TreeLink

One link in the tree.

## Canonical documentation

See [components/tree-link/index.md](../../../components/tree-link/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Visible link text supplies the accessible name. Use `label` only if additional context helps, and include the visible text in that name.

```svelte
<script lang="ts">
  import TreeLink from "./TreeLink.svelte";
</script>

<TreeLink
  href="#installation"
  label="Installation guide">Installation</TreeLink
>
<TreeLink href="#configuration">Configuration</TreeLink>
```

## Files

- `TreeLink.svelte` — Svelte 5 implementation using runes
- `TreeLink.test.ts` — vitest + @testing-library/svelte tests
- `TreeLink.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
