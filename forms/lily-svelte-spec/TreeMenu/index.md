# TreeMenu

A hierarchical tree menu. Tab enters at one visible item. Up and Down wrap through available items, and Home and End move to the first and last. Items in hidden, inert or collapsed branches are skipped. Embedded controls keep their own keyboard handling.

## Canonical documentation

See [components/tree-menu/index.md](../../../components/tree-menu/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

```svelte
<script lang="ts">
  import TreeMenu from "./TreeMenu.svelte";
  import TreeListItem from "../TreeListItem/TreeListItem.svelte";
</script>

<TreeMenu label="Sections">
  <TreeListItem>Overview</TreeListItem>
  <TreeListItem>Settings</TreeListItem>
</TreeMenu>
```

## Files

- `TreeMenu.svelte` — Svelte 5 implementation using runes
- `TreeMenu.test.ts` — vitest + @testing-library/svelte tests
- `TreeMenu.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
