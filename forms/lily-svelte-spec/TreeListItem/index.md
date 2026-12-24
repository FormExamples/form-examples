# TreeListItem

One item in a tree navigation list. Bind `expanded` for a branch and omit it for a leaf. ArrowRight opens a branch or enters its first available child. ArrowLeft closes a branch or moves to its parent. Right-to-left layouts reverse those two keys.

## Canonical documentation

See [components/tree-list-item/index.md](../../../components/tree-list-item/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

Set `aria-disabled="true"` on an unavailable item. Arrow navigation skips it, and clicking it or pressing Enter or Space leaves its action untouched.

```svelte
<script lang="ts">
  import TreeList from "../TreeList/TreeList.svelte";
  import TreeListItem from "./TreeListItem.svelte";
  let open = $state(false);
</script>

<TreeList label="Files">
  <TreeListItem
    label="Documents"
    bind:expanded={open}
  >
    Documents
    {#if open}
      <TreeList label="Documents">
        <TreeListItem>Notes</TreeListItem>
      </TreeList>
    {/if}
  </TreeListItem>
</TreeList>
```

## Files

- `TreeListItem.svelte` — Svelte 5 implementation using runes
- `TreeListItem.test.ts` — vitest + @testing-library/svelte tests
- `TreeListItem.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
