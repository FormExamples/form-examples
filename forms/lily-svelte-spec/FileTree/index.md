# FileTree

A hierarchical tree of folders and files with full APG tree keyboard support.

## Canonical documentation

See [components/file-tree/index.md](../../../components/file-tree/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

```svelte
<script lang="ts">
  import FileTree from "./FileTree.svelte";
</script>

<FileTree label="Project files"
  ><li
    role="treeitem"
    aria-selected="false"
    aria-expanded="true"
  >
    Source
    <ul role="group">
      <li
        role="treeitem"
        aria-selected="false"
      >
        App.svelte
      </li>
    </ul>
  </li>
  <li
    role="treeitem"
    aria-selected="false"
  >
    README.md
  </li></FileTree
>
```

## Changing the tree

The tree keeps one tab stop among the available items as folders expand, collapse or receive new children. It skips items marked hidden, inert or disabled, including those inside a closed folder. A nested tree or an editor inside an item handles its own keys.

Type part of a name to move focus. A half-second pause starts a new search. A repeated initial cycles between matches. For an icon-only item, supply an accessible name with `aria-label`.

## Files

- `FileTree.svelte` — Svelte 5 implementation using runes
- `FileTree.test.ts` — vitest + @testing-library/svelte tests
- `FileTree.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
