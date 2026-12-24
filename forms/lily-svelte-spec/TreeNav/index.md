# TreeNav

A named navigation landmark around a hierarchy of destinations. `TreeNav` renders a `<nav>`. Place a `TreeList` inside it for keyboard navigation between items.

## What it does

- Renders `<nav class="tree-nav">` with an accessible name.
- Forwards native attributes and event handlers to the navigation landmark.
- Leaves the tree structure, focus and branch state to its children.

## When to use it

Use a tree for hierarchical navigation where people need to expand and collapse branches. For a flat set of links, use a navigation landmark with a plain list.

## Props

- `label` — required string naming the navigation landmark.
- `class` — optional class appended to `tree-nav`.
- `children` — required snippet, usually a `TreeList` containing `TreeListItem` components.

## Usage

Bind the branch’s `expanded` state and render its children while open. Omit `expanded` on a leaf.

```svelte
<script lang="ts">
  import TreeNav from "./TreeNav.svelte";
  import TreeList from "../TreeList/TreeList.svelte";
  import TreeListItem from "../TreeListItem/TreeListItem.svelte";
  let expanded = $state(false);
</script>

<TreeNav label="Documentation">
  <TreeList label="Chapters">
    <TreeListItem
      label="Guides"
      bind:expanded
    >
      Guides
      {#if expanded}
        <TreeList label="Guides">
          <TreeListItem>Setup</TreeListItem>
          <TreeListItem>Deployment</TreeListItem>
        </TreeList>
      {/if}
    </TreeListItem>
    <TreeListItem>Reference</TreeListItem>
  </TreeList>
</TreeNav>
```

## Accessibility

- Give the navigation landmark and its tree meaningful names.
- The outer `TreeList` provides the tree role and a single tab stop. A nested list groups child items.
- Arrow Up and Arrow Down move through visible items. Home and End move to the first and last visible items.
- In a left-to-right layout, Arrow Right expands a branch and Arrow Left collapses it. In a right-to-left layout the directions reverse.

## Related components

- `TreeList` manages keyboard navigation.
- `TreeListItem` represents each branch or leaf.
- `TreeLink` provides a native link to a destination.

---

Lily™ and Lily Design System™ are trademarks.
